# -*- coding: utf-8 -*-
import undetected_chromedriver as uc
from selenium.webdriver.common.by import By
from selenium.webdriver.common.keys import Keys
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC
from selenium.common.exceptions import TimeoutException
import time, os, re, sys
import pandas as pd
from groq import Groq
import argparse
import json

# Force UTF-8 encoding for Windows console
if sys.platform == 'win32':
    import codecs
    sys.stdout = codecs.getwriter('utf-8')(sys.stdout.buffer, 'strict')
    sys.stderr = codecs.getwriter('utf-8')(sys.stderr.buffer, 'strict')

# =====================================================
# COMMAND LINE ARGUMENTS
# =====================================================
parser = argparse.ArgumentParser(description='Facebook Scraper')
parser.add_argument('--api-key', required=True, help='Groq API Key')
parser.add_argument('--reply-limit', type=int, required=True, help='Total users to reply to')
parser.add_argument('--keyword', required=True, help='Keyword to search for')
parser.add_argument('--google-pages', type=int, required=True, help='Number of Google pages to scrape')
parser.add_argument('--job-id', required=False, help='Job ID from backend')
parser.add_argument('--headless', action='store_true', help='Run in headless mode')

args = parser.parse_args()

GROQ_API_KEY = args.api_key
REPLY_LIMIT = args.reply_limit
KEYWORD = args.keyword
GOOGLE_PAGES = args.google_pages

groq_client = Groq(api_key=GROQ_API_KEY)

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

SCROLL_ROUNDS = 15
REPLY_DELAY = 30  # DO NOT LOWER

# =====================================================
# DRIVER
# =====================================================
def setup_driver(headless=False):
    options = uc.ChromeOptions()
    if headless:
        options.add_argument("--headless=new")
        options.add_argument("--disable-gpu")
        options.add_argument("--no-sandbox")
        options.add_argument("--disable-dev-shm-usage")
    else:
        options.add_argument("--start-maximized")
    options.add_argument(f"--user-data-dir={PROFILE_PATH}")
    options.add_argument("--disable-blink-features=AutomationControlled")
    
    driver = uc.Chrome(options=options, version_main=144)
    driver.execute_script(
        "Object.defineProperty(navigator,'webdriver',{get:()=>undefined})"
    )
    return driver

# =====================================================
# HELPERS
# =====================================================
def log_progress(status, progress, total_comments, total_replies, message=""):
    data = {
        "status": status,
        "progress": progress,
        "totalComments": total_comments,
        "totalReplies": total_replies,
        "message": message
    }
    print(f"PROGRESS:{json.dumps(data)}", flush=True)

def is_reel_loaded(driver):
    u = driver.current_url.lower()
    return any(x in u for x in ["/reel/", "/reels/", "/watch/"])

def fb_time_to_hours_from_comment(text):
    if not isinstance(text, str):
        return None

    match = re.search(r"\b(\d+)\s*(m|h|d|w|y)\b", text.lower())
    if not match:
        return None

    value = int(match.group(1))
    unit = match.group(2)

    if unit == "m":
        return value / 60
    if unit == "h":
        return value
    if unit == "d":
        return value * 24
    if unit == "w":
        return value * 168
    if unit == "y":
        return value * 8760

def clean_username(username_text):
    """Extract clean username from messy text"""
    if not username_text:
        return "Unknown"
    
    # Remove "Author" badge/label
    username_text = re.sub(r'\bAuthor\b', '', username_text, flags=re.IGNORECASE).strip()
    
    # Remove verified/badge indicators
    username_text = re.sub(r'\bVerified account\b', '', username_text, flags=re.IGNORECASE).strip()
    
    # Remove "Anonymous participant" repeated text
    username_text = re.sub(r'(Anonymous participant\s*\d*\s*)+', 'Anonymous participant', username_text)
    
    # Remove time indicators (e.g., "11h", "1m", "2d")
    username_text = re.sub(r'\b\d+\s*[mhdwy]\b', '', username_text, flags=re.IGNORECASE).strip()
    
    # Remove "ago" text
    username_text = re.sub(r'\bago\b', '', username_text, flags=re.IGNORECASE).strip()
    
    # Remove multiple spaces
    username_text = re.sub(r'\s+', ' ', username_text).strip()
    
    # If it's just "Anonymous participant", keep it
    if username_text.startswith("Anonymous participant"):
        return "Anonymous participant"
    
    # Remove common Facebook UI text that might leak into names
    ui_terms = ['like', 'reply', 'share', 'comment', 'edited', 'see more', 'view more', 'follow']
    for term in ui_terms:
        username_text = re.sub(r'\b' + term + r'\b', '', username_text, flags=re.IGNORECASE).strip()
    
    # Clean up any remaining artifacts
    username_text = re.sub(r'[·•]', '', username_text).strip()
    username_text = re.sub(r'\s+', ' ', username_text).strip()
    
    # If the text is too long, it's probably not just a name
    if len(username_text) > 50:
        # Take first few words that look like a name
        parts = username_text.split()
        username_text = ' '.join(parts[:3])
    
    # Final check - if empty after all cleaning, return Unknown
    if not username_text or len(username_text) < 2:
        return "Unknown"
    
    return username_text

def clean_comment(comment_text):
    """Extract clean comment text"""
    if not comment_text:
        return ""
    
    # Remove URLs
    comment_text = re.sub(r'https?://\S+', '', comment_text)
    
    # Remove "Like Like" patterns
    comment_text = re.sub(r'\bLike\b\s*\bLike\b', '', comment_text, flags=re.IGNORECASE)
    
    # Remove standalone "Like" at the end
    comment_text = re.sub(r'\s*\bLike\b\s*', ' ', comment_text).strip()
    
    # Remove "Edited" text
    comment_text = re.sub(r'\bEdited\b', '', comment_text, flags=re.IGNORECASE)
    
    # Remove reaction counts like "2 2" or "3 3"
    comment_text = re.sub(r'\b(\d+)\s+\1\b', '', comment_text)
    
    # Remove "Follow · Follow"
    comment_text = re.sub(r'·\s*Follow\s*·?\s*Follow', '', comment_text)
    
    # Remove "Reply" text
    comment_text = re.sub(r'\bReply\b', '', comment_text, flags=re.IGNORECASE)
    
    # Remove newlines and replace with spaces
    comment_text = comment_text.replace('\n', ' ')
    
    # Remove multiple spaces
    comment_text = re.sub(r'\s+', ' ', comment_text).strip()
    
    return comment_text

def extract_time_from_text(text):
    """Extract time information from comment text"""
    if not text:
        return None
    
    # Look for patterns like "1y", "2d", "3h", "45m"
    match = re.search(r'\b(\d+)\s*(y|w|d|h|m)\b', text.lower())
    if match:
        return f"{match.group(1)}{match.group(2)}"
    
    return None


# =====================================================
# GOOGLE SEARCH
# =====================================================
def google_search_and_collect_links(driver):
    driver.get("https://www.google.com")
    time.sleep(3)

    try:
        driver.find_element(By.XPATH, "//button[contains(text(),'Accept')]").click()
    except:
        pass

    q = driver.find_element(By.NAME, "q")
    q.send_keys(f'site:facebook.com "{KEYWORD}"')
    q.send_keys(Keys.RETURN)
    time.sleep(4)

    links = set()

    for page in range(GOOGLE_PAGES):
        print(f"🔍 Google page {page+1}")
        for a in driver.find_elements(By.XPATH, "//a[@href]"):
            url = a.get_attribute("href")
            if not url:
                continue
            u = url.lower()
            if "facebook.com" in u and any(x in u for x in ["/posts/", "/groups/", "permalink.php", "/reel/", "/reels/"]):
                if not any(x in u for x in ["/video", "/watch"]):
                    links.add(url.split("?")[0])
        try:
            driver.find_element(By.ID, "pnnext").click()
            time.sleep(4)
        except:
            break

    return list(links)

# =====================================================
# POST COMMENTS
# =====================================================
def load_all_post_comments(driver):
    """🔥 FIXED: Updated selectors to match current Facebook DOM structure"""
    # Wait a bit for page to load completely
    time.sleep(3)
    
    # Scroll to load comments first
    for _ in range(5):
        driver.execute_script("window.scrollBy(0, 800)")
        time.sleep(1)
    
    # Find all comment articles using the correct aria-label pattern
    # Based on the HTML: aria-label="Comment by [Username] [time] ago"
    articles = []
    
    # Primary selector: Comments have aria-label starting with "Comment by"
    try:
        comments = driver.find_elements(By.XPATH, "//div[@role='article' and contains(@aria-label, 'Comment by')]")
        if comments:
            articles.extend(comments)
            print(f"   ✓ Found {len(comments)} comments with aria-label")
    except Exception as e:
        print(f"   ⚠️ Error finding comments: {e}")
    
    # Fallback: Try to find any article elements
    if not articles:
        try:
            all_articles = driver.find_elements(By.XPATH, "//div[@role='article']")
            # Filter out the main post article (usually the first one)
            if len(all_articles) > 1:
                articles = all_articles[1:]  # Skip first article (the post itself)
                print(f"   ✓ Found {len(articles)} article elements (fallback)")
        except:
            pass
    
    print(f"   🔍 Total comment articles found: {len(articles)}")
    return articles

# =====================================================
# REEL COMMENTS
# =====================================================
def click_reel_comment_button(driver):
    try:
        btn = WebDriverWait(driver, 8).until(
            EC.element_to_be_clickable((
                By.XPATH,
                "//div[@role='button'][.//i[@data-visualcompletion='css-img']]"
            ))
        )
        driver.execute_script("arguments[0].click();", btn)
        time.sleep(2)
        return True
    except:
        return False

# =====================================================
# PARSER
# =====================================================
def parse_blocks(blocks, url):
    data = []
    for block in blocks:
        try:
            # Enhanced name extraction - try multiple selectors for Facebook's dynamic structure
            username = "Unknown"
            try:
                # Try aria-label on the comment article
                aria_label = block.get_attribute("aria-label")
                if aria_label and "Comment by" in aria_label:
                    # Extract name from "Comment by [Name] [time] ago"
                    match = re.match(r"Comment by ([^0-9]+?)(?:\s+\d+\s*[a-z]+\s+ago|\s+about)", aria_label)
                    if match:
                        username = match.group(1).strip()
                        username = clean_username(username)
            except:
                pass
            
            # If still Unknown, try finding the name link
            if username == "Unknown":
                try:
                    # Look for links with specific text content (names usually appear in links near top of comment)
                    name_links = block.find_elements(By.XPATH, ".//a[contains(@href, 'facebook.com')]")
                    for link in name_links[:3]:  # Check first 3 links only
                        link_text = link.text.strip()
                        # Filter out non-name text
                        if link_text and len(link_text) < 50 and not any(x in link_text.lower() for x in ['http', 'www', 'see more', 'view', 'like', 'reply', 'share']):
                            # Check if it contains mostly letters
                            if sum(c.isalpha() or c.isspace() for c in link_text) / max(len(link_text), 1) > 0.7:
                                username = clean_username(link_text)
                                break
                except:
                    pass
            
            # If still Unknown, try finding span with username text pattern
            if username == "Unknown":
                try:
                    # Look for spans that typically contain names
                    name_spans = block.find_elements(By.XPATH, ".//span[contains(@class, 'x193iq5w')]")
                    for span in name_spans[:5]:
                        span_text = span.text.strip()
                        # Names are usually short and don't contain URLs or special patterns
                        if span_text and 2 < len(span_text) < 40 and not any(x in span_text.lower() for x in ['http', 'www', 'like', 'reply', 'ago', 'edited']):
                            if sum(c.isalpha() or c.isspace() for c in span_text) / max(len(span_text), 1) > 0.7:
                                username = clean_username(span_text)
                                break
                except:
                    pass
                
            # Improved text extraction
            text_els = block.find_elements(By.XPATH, ".//div[@dir='auto'] | .//span")
            text_raw = " ".join(s.text for s in text_els if s.text).strip()
            text = clean_comment(text_raw)
            
            if len(text) < 5:
                continue
                
            try:
                abbr = block.find_element(By.XPATH, ".//abbr")
                time_raw = abbr.get_attribute("aria-label") or abbr.text
            except:
                time_raw = extract_time_from_text(text_raw)
                
            data.append({
                "post_url": url,
                "username": username,
                "comment": text,
                "time_raw": time_raw,
                "block": block
            })
        except Exception as e:
            print(f"   ⚠️ Error parsing comment block: {e}")
            continue
    return data

def prepare_post_for_reply(driver):
    """🔥 IMPROVED: Ensure comments + reply UI are visible with better loading"""
    time.sleep(2)

    if is_reel_loaded(driver):
        print("🎬 Preparing reel for reply...")
        click_reel_comment_button(driver)
        time.sleep(3)
    else:
        print("📰 Loading post comments...")
        load_all_post_comments(driver)

    # Scroll to wake DOM and ensure reply boxes are loaded
    driver.execute_script("window.scrollBy(0, 400)")
    time.sleep(1)
    driver.execute_script("window.scrollBy(0, -200)")
    time.sleep(1)

# =====================================================
# LLM
# =====================================================
def generate_reply(username, comment):
    prompt = f"""
Reply casually and friendly to this Facebook comment.

User: {username}
Comment: {comment}

One short sentence. Human. Not spammy.
"""
    try:
        r = groq_client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=[{"role": "user", "content": prompt}],
            temperature=0.7
        )
        return r.choices[0].message.content.strip()
    except Exception as e:
        print(f"Groq error: {e}")
        return f"Thanks for sharing your thoughts, {username}!"

# =====================================================
# POST REPLY
# =====================================================
def post_reply(driver, reply_text):
    """🔥 IMPROVED: More reliable reply posting with better element detection"""
    try:
        # Find the comment input box
        # Facebook's input box is usually a contenteditable div
        selectors = [
            "//div[@contenteditable='true' and @role='textbox']",
            "//div[@contenteditable='true' and contains(@aria-label, 'comment')]",
            "//div[@contenteditable='true']",
            "//textarea[contains(@placeholder, 'Write a comment')]"
        ]
        
        input_box = None
        for sel in selectors:
            try:
                boxes = driver.find_elements(By.XPATH, sel)
                if boxes:
                    # Pick the last one if multiple (usually the latest comment box opened)
                    input_box = boxes[-1]
                    if input_box.is_displayed():
                        break
            except:
                continue
                
        if not input_box:
            # Maybe we need to click "Reply" button first
            reply_btns = driver.find_elements(By.XPATH, "//div[@role='button' and contains(., 'Reply')]")
            if reply_btns:
                driver.execute_script("arguments[0].click();", reply_btns[0])
                time.sleep(2)
                # Try again to find input box
                for sel in selectors:
                    try:
                        boxes = driver.find_elements(By.XPATH, sel)
                        if boxes:
                            input_box = boxes[-1]
                            break
                    except:
                        continue

        if input_box:
            # Scroll into view
            driver.execute_script("arguments[0].scrollIntoView({block:'center'});", input_box)
            time.sleep(0.5)
            
            # Click to focus
            driver.execute_script("arguments[0].click();", input_box)
            time.sleep(0.5)
            
            # Type the reply character by character for human-like behavior
            for char in reply_text:
                input_box.send_keys(char)
                time.sleep(0.02)
            
            time.sleep(1)
            
            # Submit with Enter
            input_box.send_keys(Keys.ENTER)
            time.sleep(3)
            
            print("✅ Reply submitted")
            return True
        else:
            print("❌ Could not find input box")
            return False
            
    except Exception as e:
        print(f"❌ Reply error: {e}")
        return False


# =====================================================
# MAIN
# =====================================================
if __name__ == "__main__":
    driver = setup_driver(args.headless)
    print("➡️ Log in to Facebook (15s)")
    time.sleep(15)  # 🔥 FIXED: Re-enabled login delay

    urls = google_search_and_collect_links(driver)
    print(f"🔗 Found {len(urls)} URLs")
    log_progress("RUNNING", 10, 0, 0, f"Found {len(urls)} target posts")

    all_comments = []

    for i, url in enumerate(urls, 1):
        try:
            print(f"\n📄 Processing {i}/{len(urls)}: {url}")
            driver.get(url)
            time.sleep(6)  # Increased wait for Facebook to load all elements

            if is_reel_loaded(driver):
                print("🎬 Reel detected")
                if not click_reel_comment_button(driver):
                    print("ℹ️ No comment button")
                    log_progress("RUNNING", 10 + (i/len(urls)*40), len(all_comments), 0, f"Processed {i}/{len(urls)} - No comments")
                    continue
                blocks = driver.find_elements(By.XPATH, "//div[@role='article']")
            else:
                print("📰 Post detected")
                blocks = load_all_post_comments(driver)

            if not blocks:
                print("ℹ️ No comments found or timed out")
                log_progress("RUNNING", 10 + (i/len(urls)*40), len(all_comments), 0, f"Processed {i}/{len(urls)} - 0 comments")
                continue

            data = parse_blocks(blocks, driver.current_url)
            print(f"   ➜ {len(data)} comments found")
            
            # Show sample of extracted names for debugging
            if data:
                unique_users = list(set(d['username'] for d in data[:5]))
                print(f"   👥 Sample users: {', '.join(unique_users[:3])}")
            
            all_comments.extend(data)
            log_progress("RUNNING", 10 + (i/len(urls)*40), len(all_comments), 0, f"Found {len(all_comments)} total comments")
        except Exception as e:
            print(f"⚠️ Error skipping URL {i}: {e}")
            log_progress("RUNNING", 10 + (i/len(urls)*40), len(all_comments), 0, f"Error on page {i}")
            continue

    df = pd.DataFrame(all_comments)
    
    # Check if DataFrame is empty
    if df.empty:
        print("\n⚠️ No comments found to process")
        total_comments = 0
        last_1h = 0
        last_24h = 0
    else:
        # Use time_raw for hours calculation
        df["hours_ago"] = df["time_raw"].apply(fb_time_to_hours_from_comment)

        # =====================================================
        # COUNTS
        # =====================================================
        total_comments = len(df)
        last_1h = int((df["hours_ago"] <= 1).sum()) if "hours_ago" in df.columns else 0
        last_24h = int((df["hours_ago"] <= 24).sum()) if "hours_ago" in df.columns else 0

    # =====================================================
    # AUTO REPLY
    # =====================================================
    print("\n================ STARTING REPLIES ================\n")

    replied_users = set()
    reply_count = 0
    failed_count = 0
    replies_data = []  # Track replies for output

    if not df.empty:
        for _, row in df.iterrows():
            if reply_count >= REPLY_LIMIT:
                break

            if row["username"] in replied_users:
                continue

            print("\n-----------------------------------")
            print(f"👤 User: {row['username']}")
            print(f"💬 Comment: {row['comment'][:120]}")

            reply_text = generate_reply(row["username"], row["comment"])
            print(f"🤖 LLM Reply: {reply_text}")

            driver.get(row["post_url"])
            time.sleep(4)

            # 🔥 THIS IS THE FIX
            prepare_post_for_reply(driver)

            success = post_reply(driver, reply_text)
            if success:
                print("✅ Reply posted successfully")
                replied_users.add(row["username"])
                reply_count += 1
                time.sleep(REPLY_DELAY)
            else:
                print("❌ Failed to post reply")
                failed_count += 1
                time.sleep(5)
            
            # Track reply
            replies_data.append({
                "username": row["username"],
                "reply_text": reply_text,
                "success": success
            })
            log_progress("RUNNING", 50 + (reply_count/REPLY_LIMIT*40), total_comments, reply_count, f"Engaged with {row['username']}")
    else:
        print("ℹ️ No comments available for replies")

    # =====================================================
    # FINAL LOGS
    # =====================================================
    print("\n================ FINAL LOGS ================\n")
    print(f"📊 Total comments found       : {total_comments}")
    print(f"🕐 Comments last 1 hour       : {last_1h}")
    print(f"🕘 Comments last 24 hours     : {last_24h}")
    print("\n🎉 DONE")

    driver.quit()

    # Output JSON result for backend to parse
    import json
    
    # Prepare comments data for output
    comments_data = []
    if not df.empty:
        for _, row in df.iterrows():
            comments_data.append({
                "post_url": row["post_url"],
                "username": row["username"],
                "comment": row["comment"],
                "time": row.get("time_raw", "")
            })
    
    result = {
        "success": True,
        "totalComments": total_comments,
        "totalReplies": reply_count,
        "comments": comments_data,
        "replies": replies_data,
        "stats": {
            "last_1h": last_1h,
            "last_24h": last_24h,
            "failed": failed_count
        }
    }
    print("\n" + json.dumps(result))


