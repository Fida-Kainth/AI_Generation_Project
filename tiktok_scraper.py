import argparse
import json
import sys
import time
import os
import re
import undetected_chromedriver as uc
from selenium.webdriver.common.by import By
from selenium.webdriver.common.keys import Keys
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.common.action_chains import ActionChains
import pyperclip
from groq import Groq

# Force UTF-8 encoding for Windows console
if sys.platform == 'win32':
    import codecs
    sys.stdout = codecs.getwriter('utf-8')(sys.stdout.buffer, 'strict')
    sys.stderr = codecs.getwriter('utf-8')(sys.stderr.buffer, 'strict')

# ====================================================
# CONFIG
# ====================================================
REPLY_DELAY = 20
SCROLL_ROUNDS = 40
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

# ====================================================
# DRIVER SETUP
# ====================================================
def setup_driver(headless=False):
    options = uc.ChromeOptions()
    if headless:
        #options.add_argument("--headless=new")
        options.add_argument("--disable-gpu")
        options.add_argument("--no-sandbox")
        options.add_argument("--disable-dev-shm-usage")
    options.add_argument("--start-maximized")
    options.add_argument(f"--user-data-dir={PROFILE_PATH}")
    options.add_argument("--disable-blink-features=AutomationControlled")
    
    driver = uc.Chrome(options=options, version_main=144)
    driver.execute_script(
        "Object.defineProperty(navigator,'webdriver',{get:()=>undefined})"
    )
    return driver

# ====================================================
# GOOGLE SEARCH → GET TIKTOK VIDEO LINKS
# ====================================================
def google_search_tiktok(driver, keyword, google_pages):
    """Search for TikTok videos using Google"""
    links = set()
    
    # Try Google search first
    try:
        driver.get("https://www.google.com")
        time.sleep(3)

        try:
            accept_btn = driver.find_element(By.XPATH, "//button[contains(text(),'Accept') or contains(text(),'I agree')]")
            accept_btn.click()
            time.sleep(1)
        except:
            pass

        # Try to find search box
        try:
            q = driver.find_element(By.NAME, "q")
        except:
            q = driver.find_element(By.XPATH, "//textarea[@name='q']")
        
        # Improved search query
        search_query = f'tiktok.com "{keyword}"'
        q.send_keys(search_query)
        q.send_keys(Keys.RETURN)
        time.sleep(5)

        for page in range(google_pages):
            log_progress("searching", int((page / google_pages) * 20), 0, 0, f"Google page {page+1}")
            
            # Multiple XPath strategies to find links
            all_links = []
            try:
                all_links = driver.find_elements(By.XPATH, "//a[@href]")
            except:
                try:
                    all_links = driver.find_elements(By.TAG_NAME, "a")
                except:
                    pass
            
            for a in all_links:
                try:
                    href = a.get_attribute("href")
                    if href and "tiktok.com" in href and "/video/" in href:
                        # Clean the URL
                        clean = href.split("?")[0].split("#")[0]
                        if clean.startswith("http"):
                            links.add(clean)
                            print(f"✓ Found: {clean}")
                except:
                    continue

            # Try to go to next page
            if page < google_pages - 1:
                try:
                    next_btn = driver.find_element(By.ID, "pnnext")
                    next_btn.click()
                    time.sleep(4)
                except:
                    print("⚠️ No more Google pages available")
                    break
        
        log_progress("searching", 20, 0, 0, f"Found {len(links)} videos from Google")
        
    except Exception as e:
        print(f"⚠️ Google search failed: {e}")
        log_progress("searching", 20, 0, 0, "Google search failed, trying TikTok directly")
    
    # If Google didn't work, try TikTok search directly
    if len(links) == 0:
        try:
            print("🔍 Trying TikTok search directly...")
            driver.get("https://www.tiktok.com/search")
            time.sleep(4)
            
            # Find search box
            try:
                search_box = driver.find_element(By.XPATH, "//input[@type='search' or @placeholder='Search']")
                search_box.send_keys(keyword)
                search_box.send_keys(Keys.RETURN)
                time.sleep(5)
                
                # Scroll to load more videos
                for i in range(3):
                    driver.execute_script("window.scrollTo(0, document.body.scrollHeight);")
                    time.sleep(2)
                
                # Find video links
                video_links = driver.find_elements(By.XPATH, "//a[contains(@href, '/video/')]")
                for link in video_links[:10]:  # Limit to 10 videos
                    href = link.get_attribute("href")
                    if href:
                        clean = href.split("?")[0].split("#")[0]
                        links.add(clean)
                        print(f"✓ Found: {clean}")
                
                log_progress("searching", 30, 0, 0, f"Found {len(links)} videos from TikTok search")
            except Exception as e:
                print(f"⚠️ TikTok search box not found: {e}")
        except Exception as e:
            print(f"⚠️ TikTok direct search failed: {e}")
    
    log_progress("searching", 30, 0, 0, f"Total: {len(links)} TikTok videos")
    return list(links)

# ====================================================
# OPEN COMMENTS PANEL
# ====================================================
def open_tiktok_comments(driver):
    """Open TikTok comments panel with multiple strategies"""
    try:
        # Strategy 1: Click comment icon
        btn = WebDriverWait(driver, 10).until(
            EC.element_to_be_clickable((By.XPATH, "//span[@data-e2e='comment-icon']"))
        )
        driver.execute_script("arguments[0].click()", btn)
        time.sleep(3)
        print("✓ Opened comments panel")
        return True
    except Exception as e:
        print(f"⚠️ Could not open comments: {e}")
        # Strategy 2: Try clicking comment count
        try:
            comment_count = driver.find_element(By.XPATH, "//strong[@data-e2e='comment-count']")
            driver.execute_script("arguments[0].click()", comment_count)
            time.sleep(3)
            print("✓ Opened comments via count")
            return True
        except:
            pass
        return False

# ====================================================
# SCROLL COMMENT PANEL
# ====================================================
def scroll_comments(driver, rounds=SCROLL_ROUNDS):
    """Scroll the comment panel to load more comments"""
    try:
        # Wait for comment container to be present
        comment_container = WebDriverWait(driver, 10).until(
            EC.presence_of_element_located((
                By.XPATH, 
                "//div[contains(@class,'DivCommentListContainer')]"
            ))
        )
        
        print(f"📜 Scrolling comment panel {rounds} times...")
        for i in range(rounds):
            driver.execute_script(
                "arguments[0].scrollTop = arguments[0].scrollHeight", 
                comment_container
            )
            time.sleep(0.5)
        
        # Wait a bit for final comments to load
        time.sleep(2)
        print("✓ Scrolling complete")
        return comment_container
    except Exception as e:
        print(f"⚠️ Scroll error: {e}")
        return None

# ====================================================
# PARSE TIKTOK COMMENTS - COMPLETELY FIXED
# ====================================================
def parse_tiktok_comments(driver, url):
    """Parse TikTok comments with multiple fallback strategies"""
    out = []
    
    try:
        # Wait for comments to load - try multiple container classes
        WebDriverWait(driver, 10).until(
            EC.presence_of_element_located((
                By.XPATH, 
                "//div[contains(@class,'DivCommentObjectWrapper') or contains(@class,'DivCommentItemWrapper') or contains(@class,'DivCommentItemContainer')]"
            ))
        )
    except Exception as e:
        print(f"⚠️ No comments found or timeout: {e}")
        return out
    
    # Try multiple container selectors
    blocks = []
    for selector in [
        "//div[contains(@class,'DivCommentObjectWrapper')]",
        "//div[contains(@class,'DivCommentItemWrapper')]",
        "//div[contains(@class,'DivCommentItemContainer')]"
    ]:
        blocks = driver.find_elements(By.XPATH, selector)
        if blocks:
            print(f"📝 Found {len(blocks)} comment blocks using selector")
            break
    
    if not blocks:
        print("❌ No comment blocks found")
        return out
    
    for idx, b in enumerate(blocks, 1):
        try:
            # USERNAME - Multiple fallback strategies
            user = ""
            for user_xpath in [
                ".//p[contains(@class,'weight-medium')]",
                ".//a[contains(@href,'/@')]",
                ".//p[contains(@class,'StyledTUXText')]",
                ".//span[contains(@class,'weight-medium')]",
                ".//a[contains(@data-e2e,'comment-username')]//span",
                ".//span[@data-e2e='comment-username-1']"
            ]:
                try:
                    user_elem = b.find_element(By.XPATH, user_xpath)
                    user = user_elem.text.strip()
                    if user:
                        break
                except:
                    continue
            
            if not user:
                if idx <= 5:
                    print(f"  ⚠️ Comment {idx}: No username found")
                continue  # Skip if username not found

            # COMMENT TEXT - Multiple fallback strategies
            text = ""
            for text_xpath in [
                ".//span[@data-e2e='comment-level-1']",
                ".//span[contains(@class,'weight-normal') and contains(@style,'font-size: 15px')]",
                ".//span[contains(@class,'TUXText--weight-normal')]",
                ".//p[@data-e2e='comment-level-1']"
            ]:
                try:
                    text_elem = b.find_element(By.XPATH, text_xpath)
                    text = text_elem.text.strip()
                    if text:
                        break
                except:
                    continue
            
            # If still no text, try getting all TUXText spans and pick the longest
            if not text:
                try:
                    text_spans = b.find_elements(By.XPATH, ".//span[contains(@class,'TUXText')]")
                    for span in text_spans:
                        t = span.text.strip()
                        if len(t) > len(text) and t != user:
                            text = t
                except:
                    pass
            
            if not text:
                if idx <= 5:
                    print(f"  ⚠️ Comment {idx}: user='{user}', no text found")
                continue  # Skip if comment text not found

            # TIMESTAMP
            time_raw = ""
            try:
                time_raw = b.find_element(
                    By.XPATH,
                    ".//span[contains(@style,'color: var(--ui-text-placeholder)')]"
                ).text.strip()
            except:
                try:
                    time_raw = b.find_element(
                        By.XPATH,
                        ".//span[contains(@class,'TimeAgo') or contains(@data-e2e,'comment-time')]"
                    ).text.strip()
                except:
                    pass

            out.append({
                "post_url": url,
                "username": user,
                "comment": text,
                "time": time_raw,
                "block": b
            })
            
            if idx <= 5:  # Print first 5 for debugging
                print(f"  ✓ @{user}: {text[:50]}...")
                
        except Exception as e:
            if idx <= 5:  # Log first 5 errors for debugging
                print(f"  ⚠️ Failed to parse comment {idx}: {e}")
            continue
    
    print(f"✅ Successfully parsed {len(out)} comments")
    return out

# ====================================================
# GENERATE REPLY (AI)
# ====================================================
def generate_reply(groq_client, author, comment):
    prompt = f"""
Write a natural, polite TikTok reply to this comment.

User: {author}
Comment: {comment}

One short sentence. No emojis. No links.
"""
    try:
        r = groq_client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=[{"role": "user", "content": prompt}],
            temperature=0.6,
            max_tokens=100
        )
        return r.choices[0].message.content.strip()
    except Exception as e:
        print(f"❌ AI generation failed: {e}")
        return f"Thanks for your comment, {author}!"

# ====================================================
# POST TIKTOK REPLY
# ====================================================
def post_tiktok_reply(driver, comment_block, author, reply_text):
    """Post a reply to a specific comment on TikTok"""
    try:
        driver.execute_script("arguments[0].scrollIntoView({block: 'center'});", comment_block)
        time.sleep(1)
        
        # Find reply button with multiple strategies
        reply_btn = None
        for btn_xpath in [
            ".//p[@data-e2e='comment-reply-1' and @role='button']",
            ".//p[contains(text(),'Reply') and @role='button']",
            ".//button[contains(text(),'Reply')]"
        ]:
            try:
                reply_btn = comment_block.find_element(By.XPATH, btn_xpath)
                break
            except:
                continue
        
        if not reply_btn:
            print("❌ Reply button not found")
            return False
            
        driver.execute_script("arguments[0].click();", reply_btn)
        time.sleep(1.5)
        
        # Find comment input
        comment_input = WebDriverWait(driver, 5).until(
            EC.presence_of_element_located(
                (By.XPATH, "//div[@data-e2e='comment-input']//div[@contenteditable='true']")
            )
        )
        
        driver.execute_script("arguments[0].click();", comment_input)
        time.sleep(0.5)
        
        full_text = f"@{author} {reply_text}"
        
        # Use clipboard for reliable text input
        pyperclip.copy(full_text)
        comment_input.send_keys(Keys.CONTROL, 'v')
        time.sleep(1)
        
        # Post the reply
        try:
            post_btn = driver.find_element(
                By.XPATH,
                "//button[@data-e2e='comment-post']"
            )
            driver.execute_script("arguments[0].click();", post_btn)
        except:
            comment_input.send_keys(Keys.RETURN)
        
        time.sleep(2)
        print(f"✅ Reply posted to @{author}")
        return True
        
    except Exception as e:
        print(f"❌ Reply failed for @{author}: {e}")
        return False

# ====================================================
# MAIN PROCESS
# ====================================================
def main():
    parser = argparse.ArgumentParser(description='TikTok Scraper')
    parser.add_argument('--api-key', required=True, help='Groq API Key')
    parser.add_argument('--keyword', required=True, help='Search keyword')
    parser.add_argument('--google-pages', type=int, default=1, help='Google pages to scrape')
    parser.add_argument('--reply-limit', type=int, default=1, help='Max replies')
    parser.add_argument('--scroll-rounds', type=int, default=40, help='Comment scroll rounds')
    parser.add_argument('--job-id', required=True, help='Job ID')
    parser.add_argument('--headless', action='store_true', help='Run headless')
    parser.add_argument('--no-headless', dest='headless', action='store_false', help='Run with visible browser')
    parser.set_defaults(headless=True)
    
    args = parser.parse_args()
    
    try:
        driver = setup_driver(args.headless)
        groq_client = Groq(api_key=args.api_key)
        
        log_progress("running", 5, 0, 0, "Starting TikTok scraper")
        
        # Check if logged in to TikTok
        print("🔍 Checking TikTok login status...")
        driver.get("https://www.tiktok.com")
        time.sleep(4)
        
        try:
            # Look for profile icon or user menu (indicates logged in)
            driver.find_element(By.XPATH, "//div[@data-e2e='profile-icon']")
            print("✅ Logged in to TikTok")
        except:
            print("⚠️ WARNING: Not logged in to TikTok - comments may not be visible!")
            print("   Run 'Setup Profiles' to log in first")
        
        # Search for TikTok videos
        video_urls = google_search_tiktok(driver, args.keyword, args.google_pages)
        
        if len(video_urls) == 0:
            print("❌ No TikTok videos found")
            result = {
                "success": False,
                "jobId": args.job_id,
                "platform": "TIKTOK",
                "totalComments": 0,
                "totalReplies": 0,
                "comments": [],
                "replies": [],
                "error": "No videos found for keyword"
            }
            print("\n" + json.dumps(result))
            log_progress("failed", 0, 0, 0, "No videos found")
            return
        
        all_comments = []
        
        # Scrape comments from videos
        for idx, url in enumerate(video_urls[:5]):  # Limit to 5 videos
            progress = 30 + int((idx / 5) * 40)
            log_progress("running", progress, len(all_comments), 0, f"Processing video {idx+1}")
            
            print(f"\n📄 Opening: {url}")
            driver.get(url)
            time.sleep(5)  # Increased wait time for page load
            
            # Wait for video to load
            try:
                WebDriverWait(driver, 10).until(
                    EC.presence_of_element_located((By.XPATH, "//video"))
                )
                print("✓ Video loaded")
            except:
                print("⚠️ Video did not load properly")

            if not open_tiktok_comments(driver):
                print("❌ Could not open comments")
                continue

            scroll_comments(driver, args.scroll_rounds)
            comments = parse_tiktok_comments(driver, url)
            print(f"💬 Extracted: {len(comments)} comments")
            all_comments.extend(comments)
        
        log_progress("running", 70, len(all_comments), 0, f"Collected {len(all_comments)} comments")
        
        # Reply phase
        replied_users = set()
        reply_count = 0
        replies_data = []
        
        for comment in all_comments:
            if reply_count >= args.reply_limit:
                break
            
            user = comment["username"]
            text = comment["comment"]
            
            if user in replied_users:
                continue
            
            print(f"\n👤 {user}")
            print(f"💬 {text[:100]}")
            
            reply = generate_reply(groq_client, user, text)
            print("🤖", reply)
            
            driver.get(comment["post_url"])
            time.sleep(3)
            
            if not open_tiktok_comments(driver):
                print("❌ Could not open comments")
                continue

            scroll_comments(driver, rounds=20)
            
            # Find the specific comment block - use same improved parsing
            blocks = driver.find_elements(
                By.XPATH, 
                "//div[contains(@class,'DivCommentObjectWrapper') or contains(@class,'DivCommentItemWrapper')]"
            )
            
            target = None
            for b in blocks:
                try:
                    # Use same improved parsing logic to find matching comment
                    u = ""
                    for user_xpath in [
                        ".//p[contains(@class,'weight-medium')]",
                        ".//a[contains(@href,'/@')]",
                        ".//span[@data-e2e='comment-username-1']"
                    ]:
                        try:
                            u = b.find_element(By.XPATH, user_xpath).text.strip()
                            if u:
                                break
                        except:
                            continue
                    
                    c = ""
                    for text_xpath in [
                        ".//span[@data-e2e='comment-level-1']",
                        ".//span[contains(@class,'TUXText--weight-normal')]",
                        ".//p[@data-e2e='comment-level-1']"
                    ]:
                        try:
                            c = b.find_element(By.XPATH, text_xpath).text.strip()
                            if c:
                                break
                        except:
                            continue
                    
                    if u == user and c == text:
                        target = b
                        break
                except:
                    continue

            if not target:
                print(f"⚠️ Could not find comment by @{user}")
                continue

            if post_tiktok_reply(driver, target, user, reply):
                replied_users.add(user)
                reply_count += 1
                replies_data.append({
                    "username": user,
                    "reply_text": reply,
                    "success": True
                })
                progress = 70 + int((reply_count / args.reply_limit) * 30)
                log_progress("running", progress, len(all_comments), reply_count, f"Replied to {user}")
                time.sleep(REPLY_DELAY)
            else:
                replies_data.append({
                    "username": user,
                    "reply_text": reply,
                    "success": False
                })
                time.sleep(10)
        
        comments_output = [{
            "post_url": c["post_url"],
            "username": c["username"],
            "comment": c["comment"],
            "time": c["time"]
        } for c in all_comments]
        
        result = {
            "success": True,
            "jobId": args.job_id,
            "platform": "TIKTOK",
            "totalComments": len(all_comments),
            "totalReplies": reply_count,
            "comments": comments_output[:100],
            "replies": replies_data
        }
        
        print("\n" + json.dumps(result))
        log_progress("completed", 100, len(all_comments), reply_count, "Job completed")
        
    except Exception as e:
        import traceback
        traceback.print_exc()
        log_progress("failed", 0, 0, 0, str(e))
        sys.exit(1)
    finally:
        driver.quit()

if __name__ == "__main__":
    main()
