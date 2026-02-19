import argparse
import json
import sys
import time
import os
import re
import pandas as pd
import undetected_chromedriver as uc
from selenium.webdriver.common.by import By
from selenium.webdriver.common.keys import Keys
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC
from groq import Groq

# Force UTF-8 encoding for Windows console
if sys.platform == 'win32':
    import codecs
    sys.stdout = codecs.getwriter('utf-8')(sys.stdout.buffer, 'strict')
    sys.stderr = codecs.getwriter('utf-8')(sys.stderr.buffer, 'strict')

# =====================================================
# CONFIG
# =====================================================
REPLY_DELAY = 60
SCROLL_ROUNDS = 10
BASE_DIR = os.path.dirname(os.path.abspath(__file__))

def get_chrome_profile_path():
    """Get Chrome profile path from config file (set by setup_chrome_profile.py)"""
    config_file = os.path.join(BASE_DIR, "chrome_profile_config.json")
    
    # Check if config exists
    if os.path.exists(config_file):
        try:
            with open(config_file, 'r') as f:
                config = json.load(f)
                profile_path = config.get('profile_path', '')
                if profile_path and os.path.exists(profile_path):
                    return profile_path
        except:
            pass
    
    # Fallback to local chrome_profile folder
    print("⚠️  No Chrome profile config found. Using default local path.")
    print("   Run 'python setup_chrome_profile.py' to configure your profile location.")
    fallback_path = os.path.join(BASE_DIR, 'chrome_profile')
    os.makedirs(fallback_path, exist_ok=True)
    return fallback_path

PROFILE_PATH = get_chrome_profile_path()
print(f"📁 Using Chrome profile: {PROFILE_PATH}")

def log_progress(status, progress, total_comments, total_replies, message=""):
    data = {
        "status": status,
        "progress": progress,
        "totalComments": total_comments,
        "totalReplies": total_replies,
        "message": message
    }
    print(f"PROGRESS:{json.dumps(data)}", flush=True)

def setup_driver(headless=False):
    options = uc.ChromeOptions()
    if headless:
        options.add_argument("--headless=new")
        options.add_argument("--disable-gpu")
        options.add_argument("--no-sandbox")
        options.add_argument("--disable-dev-shm-usage")
    options.add_argument("--start-maximized")
    options.add_argument(f"--user-data-dir={PROFILE_PATH}")
    options.add_argument("--disable-blink-features=AutomationControlled")
    
    driver = uc.Chrome(options=options, version_main=144)
    driver.execute_script("Object.defineProperty(navigator,'webdriver',{get:()=>undefined})")
    return driver

# =====================================================
# HELPERS
# =====================================================
def google_search(driver, keyword, google_pages):
    driver.get("https://www.google.com")
    time.sleep(3)
    try:
        driver.find_element(By.XPATH, "//button[contains(text(),'Accept')]").click()
    except:
        pass
    
    q = driver.find_element(By.NAME, "q")
    # 🔥 FIXED: Search both twitter.com AND x.com
    q.send_keys(f'(site:twitter.com OR site:x.com) "{keyword}" "status"')
    q.send_keys(Keys.RETURN)
    time.sleep(4)
    
    links = set()
    for page in range(google_pages):
        log_progress("searching", int((page / google_pages) * 30), 0, 0, f"Google page {page+1}")
        for a in driver.find_elements(By.XPATH, "//a[@href]"):
            href = a.get_attribute("href")
            # 🔥 FIXED: Accept both twitter.com and x.com
            if href and ("/status/" in href) and ("twitter.com" in href or "x.com" in href):
                # Normalize all URLs to x.com
                clean_url = href.split("?")[0]
                clean_url = clean_url.replace("twitter.com", "x.com")
                links.add(clean_url)
        try:
            driver.find_element(By.ID, "pnnext").click()
            time.sleep(3)
        except:
            break
    return list(links)

def load_all_replies(driver, max_rounds=SCROLL_ROUNDS):
    """🔥 FIXED: More aggressive scrolling with better detection"""
    last_count = 0
    no_change_count = 0
    
    for i in range(max_rounds):
        # Scroll more aggressively (1200px instead of 900px)
        driver.execute_script("window.scrollBy(0, 1200)")
        time.sleep(2)  # Increased wait time
        
        tweets = driver.find_elements(By.XPATH, "//article[@data-testid='tweet']")
        
        if len(tweets) == last_count:
            no_change_count += 1
            # Stop if no new content after 3 consecutive scrolls
            if no_change_count >= 3:
                break
        else:
            no_change_count = 0
        
        last_count = len(tweets)
        
        # Extra scroll to bottom every 5 rounds
        if i % 5 == 0:
            driver.execute_script("window.scrollTo(0, document.body.scrollHeight);")
            time.sleep(1)
    
    return tweets

def parse_replies(blocks, url):
    """Parse tweet blocks and extract data WITHOUT storing WebElements"""
    data = []
    for block in blocks:
        try:
            comment = block.find_element(By.XPATH, ".//div[@data-testid='tweetText']").text.strip()
            if len(comment) < 5: 
                continue
            username = block.find_element(By.XPATH, ".//div[@dir='ltr']/span").text.strip()
            # Get datetime attribute to re-find tweet later
            time_raw = block.find_element(By.XPATH, ".//time").get_attribute("datetime")
            
            data.append({
                "platform": "Twitter",
                "post_url": url,
                "username": username,
                "comment": comment,
                "time": time_raw  # Store datetime instead of WebElement
            })
        except: 
            continue
    return data

# =====================================================
# REPLY LOGIC
# =====================================================
def generate_reply(groq_client, username, comment):
    prompt = f"""
Reply casually and naturally to this Twitter reply.

User: {username}
Reply: {comment}

One short sentence. Human. No emojis. No links.
"""
    try:
        r = groq_client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=[{"role": "user", "content": prompt}],
            temperature=0.6
        )
        return r.choices[0].message.content.strip()
    except:
        return f"Interesting point, {username}!"

def open_reply_modal(driver, time_raw):
    """Find and click the specific tweet using its datetime attribute"""
    xpath = f"//article[@data-testid='tweet'][.//time[@datetime='{time_raw}']]"
    
    WebDriverWait(driver, 20).until(
        EC.presence_of_element_located((By.XPATH, xpath))
    )
    
    block = driver.find_element(By.XPATH, xpath)
    
    driver.execute_script(
        "arguments[0].scrollIntoView({block:'center'});", block
    )
    time.sleep(1)
    
    # Click entire article to open reply modal
    driver.execute_script("arguments[0].click();", block)
    time.sleep(4)

def type_reply(driver, text):
    """Type reply text into the editor"""
    editor = WebDriverWait(driver, 20).until(
        EC.presence_of_element_located(
            (By.XPATH, "//div[@contenteditable='true' and @role='textbox']")
        )
    )
    
    editor.click()
    time.sleep(0.5)
    
    editor.send_keys(text)
    
    # Force React to notice input
    driver.execute_script("""
        arguments[0].dispatchEvent(
            new InputEvent('input', { bubbles: true })
        );
    """, editor)
    
    time.sleep(1)

def submit_reply(driver):
    """Find and click the reply submit button"""
    # Try both possible submit buttons
    for testid in ["tweetButton", "tweetButtonInline"]:
        try:
            btn = WebDriverWait(driver, 10).until(
                EC.element_to_be_clickable(
                    (By.XPATH, f"//button[@data-testid='{testid}']")
                )
            )
            
            # Ensure enabled
            driver.execute_script(
                "arguments[0].scrollIntoView({block:'center'});", btn
            )
            time.sleep(0.5)
            
            driver.execute_script("arguments[0].click();", btn)
            time.sleep(3)
            return
        except:
            continue
    
    raise Exception("Reply submit button not clickable")

def post_twitter_reply(driver, time_raw, reply_text):
    """Post reply to a tweet using datetime to find it"""
    try:
        open_reply_modal(driver, time_raw)
        type_reply(driver, reply_text)
        submit_reply(driver)
        return True
    except Exception as e:
        print(f"❌ Reply failed: {e}")
        return False

def load_all_comments_before_reply(driver, max_rounds=30):
    """Reload comments before posting reply"""
    last_count = 0
    
    for _ in range(max_rounds):
        driver.execute_script("window.scrollBy(0, 1200);")
        time.sleep(1.5)
        
        tweets = driver.find_elements(By.XPATH, "//article[@data-testid='tweet']")
        if len(tweets) == last_count:
            break
        
        last_count = len(tweets)

# =====================================================
# MAIN
# =====================================================
def main():
    parser = argparse.ArgumentParser(description='Twitter Scraper')
    parser.add_argument('--api-key', required=True, help='Groq API Key')
    parser.add_argument('--keyword', required=True, help='Search keyword')
    parser.add_argument('--google-pages', type=int, default=2, help='Google pages to scrape')
    parser.add_argument('--reply-limit', type=int, default=5, help='Max replies')
    parser.add_argument('--job-id', required=True, help='Job ID')
    parser.add_argument('--headless', action='store_true', help='Run in headless mode')
    parser.add_argument('--no-headless', dest='headless', action='store_false', help='Run with visible browser')
    parser.set_defaults(headless=True)  # Default to headless mode
    
    args = parser.parse_args()
    driver = setup_driver(args.headless)
    groq_client = Groq(api_key=args.api_key)
    
    try:
        log_progress("running", 5, 0, 0, "Starting Twitter scraper")
        urls = google_search(driver, args.keyword, args.google_pages)
        log_progress("running", 30, 0, 0, f"Found {len(urls)} tweets")
        
        all_comments = []
        replies_data = []
        reply_count = 0
        
        for i, url in enumerate(urls[:10]):
            progress = 30 + int((i / 10) * 40)
            log_progress("running", progress, len(all_comments), reply_count, f"Processing tweet {i+1}")
            
            driver.get(url)
            time.sleep(5)
            blocks = load_all_replies(driver)
            parsed = parse_replies(blocks, url)
            all_comments.extend(parsed)
            
            # Reply to tweets
            for row in parsed:
                if reply_count >= args.reply_limit:
                    break
                
                reply_text = generate_reply(groq_client, row["username"], row["comment"])
                
                # Navigate back to the post
                driver.get(row["post_url"])
                time.sleep(5)
                
                # Reload comments to ensure tweet is in DOM
                load_all_comments_before_reply(driver)
                
                # Post reply using datetime to find the tweet
                success = post_twitter_reply(driver, row["time"], reply_text)
                
                if success:
                    reply_count += 1
                    replies_data.append({
                        "username": row["username"], 
                        "reply_text": reply_text, 
                        "success": True
                    })
                    log_progress("running", progress, len(all_comments), reply_count, f"Replied to {row['username']}")
                    time.sleep(REPLY_DELAY)
                else:
                    replies_data.append({
                        "username": row["username"], 
                        "reply_text": reply_text, 
                        "success": False
                    })
                    time.sleep(10)
                
                # Stop after first successful reply (as in notebook)
                if success:
                    break
            
            if reply_count >= args.reply_limit:
                break
        
        comments_output = [{"post_url": c["post_url"], "username": c["username"], "comment": c["comment"]} for c in all_comments]
        
        result = {
            "success": True,
            "jobId": args.job_id,
            "platform": "TWITTER",
            "totalComments": len(all_comments),
            "totalReplies": reply_count,
            "comments": comments_output[:100],
            "replies": replies_data
        }
        
        print("\n" + json.dumps(result))
        log_progress("completed", 100, len(all_comments), reply_count, "Job completed")
        
    except Exception as e:
        log_progress("failed", 0, 0, 0, str(e))
        sys.exit(1)
    finally:
        driver.quit()

if __name__ == "__main__":
    main()
