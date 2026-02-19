# -*- coding: utf-8 -*-
import undetected_chromedriver as uc
from selenium.webdriver.common.by import By
from selenium.webdriver.common.keys import Keys
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC
import time, os, re, sys, json
import pandas as pd
from groq import Groq
import pyperclip
from selenium.webdriver.common.action_chains import ActionChains
import argparse
from collections import defaultdict

# Force UTF-8 encoding for Windows console
if sys.platform == 'win32':
    import codecs
    sys.stdout = codecs.getwriter('utf-8')(sys.stdout.buffer, 'strict')
    sys.stderr = codecs.getwriter('utf-8')(sys.stderr.buffer, 'strict')

# =====================================================
# COMMAND LINE ARGUMENTS
# =====================================================
parser = argparse.ArgumentParser(description='Reddit Scraper')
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

# =====================================================
# CONFIG
# =====================================================
REPLY_DELAY = 45  # DO NOT LOWER
SCROLL_ROUNDS = 30  # 🔥 INCREASED from 4 to 30 for better comment loading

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

groq = Groq(api_key=GROQ_API_KEY)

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
    options.add_argument("--start-maximized")
    options.add_argument(f"--user-data-dir={PROFILE_PATH}")
    options.add_argument("--disable-blink-features=AutomationControlled")
    options.add_argument("--disable-notifications")
    
    driver = uc.Chrome(options=options, version_main=144)
    driver.execute_script(
        "Object.defineProperty(navigator,'webdriver',{get:()=>undefined})"
    )
    return driver

# =====================================================
# GOOGLE SEARCH (REDDIT POSTS ONLY)
# =====================================================
def google_search_reddit_posts(driver):
    driver.get("https://www.google.com")
    time.sleep(3)

    try:
        driver.find_element(By.XPATH, "//button[contains(.,'Accept')]").click()
    except:
        pass

    q = driver.find_element(By.NAME, "q")
    q.send_keys(f"site:reddit.com/comments {KEYWORD}")
    q.send_keys(Keys.RETURN)
    time.sleep(4)

    links = set()

    for page in range(GOOGLE_PAGES):
        print(f"🔍 Google page {page+1}")

        for a in driver.find_elements(By.XPATH, "//a[@href]"):
            href = a.get_attribute("href")
            if href and "reddit.com/comments/" in href:
                if "old.reddit.com" not in href:
                    links.add(href.split("?")[0])

        try:
            driver.find_element(By.ID, "pnnext").click()
            time.sleep(4)
        except:
            break

    print(f"Found {len(links)} Reddit links")
    log_progress("RUNNING", 10, 0, 0, f"Found {len(links)} Reddit threads")
    return list(links)

# =====================================================
# SCROLL (IMPROVED)
# =====================================================
def scroll_page(driver, rounds=30):
    """🔥 IMPROVED: More aggressive scrolling with better detection"""
    last_count = 0
    no_change_count = 0
    
    print(f"   🔄 Starting scroll (max {rounds} rounds)...")
    
    for i in range(rounds):
        # Scroll to bottom
        driver.execute_script("window.scrollTo(0, document.body.scrollHeight)")
        time.sleep(1.5)
        
        # Also scroll by fixed amount to catch lazy-loaded content
        driver.execute_script("window.scrollBy(0, 1500);")
        time.sleep(1.5)
        
        # Check if new content loaded
        current_height = driver.execute_script("return document.body.scrollHeight")
        
        if i > 0 and current_height == last_count:
            no_change_count += 1
            # Stop if no new content after 3 consecutive scrolls
            if no_change_count >= 3:
                print(f"   ✅ Scroll complete after {i+1} rounds (no new content)")
                break
        else:
            no_change_count = 0
            if i % 5 == 0 and i > 0:
                print(f"   📊 Scroll round {i+1}/{rounds}...")
        
        last_count = current_height

# =====================================================
# EXTRACT COMMENTS (IMPROVED)
# =====================================================
def extract_comments(driver, post_url):
    """🔥 IMPROVED: Better comment extraction with enhanced scrolling"""
    print(f"\n📄 Opening: {post_url}")
    driver.get(post_url)
    time.sleep(6)

    # Improved scrolling to load all comments
    scroll_page(driver, SCROLL_ROUNDS)
    
    # Extra scroll at the end to ensure everything loaded
    driver.execute_script("window.scrollTo(0, document.body.scrollHeight)")
    time.sleep(2)

    comments = []
    blocks = driver.find_elements(By.XPATH, "//shreddit-comment | //div[@data-testid='comment']")
    print(f"💬 Found {len(blocks)} comment blocks")

    for block in blocks:
        try:
            full_text = block.text.strip()
            if not full_text or len(full_text) < 5:
                continue

            # Advanced author detection
            author = "Unknown"
            try:
                author_el = block.find_element(By.XPATH, ".//a[contains(@href,'/user/')]")
                author = author_el.text.strip().replace("u/", "")
            except:
                # Try to extract from first line of text
                match = META_PATTERN.search(full_text)
                if match:
                    author = match.group("username")

            # Clean the comment text
            text = clean_comment_text(full_text)
            if not text or len(text) < 5:
                continue

            # 🔥 FIXED: Store author and text only - NO WebElement storage
            comments.append({
                "post_url": post_url,
                "author": author,
                "text": text
            })
        except:
            continue

    print(f"✅ Extracted {len(comments)} valid comments")
    return comments

# =====================================================
# LLM REPLY
# =====================================================
def generate_reply(username, comment):
    prompt = f"""
Reply casually and naturally to this Reddit comment.

User: {username}
Comment: {comment}

One short sentence. Human. No hashtags.
"""
    try:
        r = groq.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=[{"role": "user", "content": prompt}],
            temperature=0.6
        )
        return r.choices[0].message.content.strip()
    except Exception as e:
        print(f"Groq error: {e}")
        return f"Interesting perspective, {username}!"

# =====================================================
# POST REPLY (REFIND COMMENT BY AUTHOR + TEXT)
# =====================================================
def find_comment_by_author_and_text(driver, author, text_snippet):
    """Find comment block by author name and text content"""
    try:
        blocks = driver.find_elements(By.XPATH, "//shreddit-comment | //div[@data-testid='comment']")
        
        for block in blocks:
            block_text = block.text.strip()
            if author in block_text and text_snippet[:50] in block_text:
                return block
        
        return None
    except:
        return None

def post_reply_to_comment(driver, post_url, author, text, reply_text):
    """Navigate to post and reply to specific comment"""
    try:
        # 1. Navigate to the post
        driver.get(post_url)
        time.sleep(6)
        
        # 2. Scroll to load comments
        scroll_page(driver, 3)
        
        # 3. Find the comment block by author and text
        block = find_comment_by_author_and_text(driver, author, text)
        if not block:
            print(f"❌ Could not find comment by {author}")
            return False
        
        # 4. Scroll into view
        driver.execute_script(
            "arguments[0].scrollIntoView({block:'center'});", block
        )
        time.sleep(1)

        # 5. Click Reply button
        reply_btn = block.find_element(
            By.XPATH, ".//span[normalize-space()='Reply']/ancestor::button"
        )
        driver.execute_script("arguments[0].click();", reply_btn)
        time.sleep(3)

        # 6. Copy text to clipboard
        pyperclip.copy(reply_text)

        # 7. Focus editor using TAB navigation
        actions = ActionChains(driver)
        actions.send_keys(Keys.TAB).pause(0.5)
        actions.send_keys(Keys.TAB).pause(0.5)
        actions.send_keys(Keys.TAB).perform()
        time.sleep(1)

        # 8. Paste text
        actions = ActionChains(driver)
        actions.key_down(Keys.CONTROL).send_keys("v").key_up(Keys.CONTROL).perform()
        time.sleep(2)

        # 9. Submit using CTRL + ENTER
        actions = ActionChains(driver)
        actions.key_down(Keys.CONTROL).send_keys(Keys.ENTER).key_up(Keys.CONTROL).perform()
        time.sleep(2)

        print("✅ Reply posted")
        return True

    except Exception as e:
        print(f"❌ Reply failed: {e}")
        return False


# =====================================================
# TEXT CLEANING
# =====================================================
META_PATTERN = re.compile(
    r"(?P<username>[A-Za-z0-9_-]+)\s+[•â€¢]\s+(?P<value>\d+)\s*(?P<unit>[a-zA-Z]+)",
    re.MULTILINE
)

REDUNDANT_LINES = {
    "upvote", "downvote", "reply", "award",
    "share", "follow", "report", "save"
}

def normalize_time(value, unit):
    unit = unit.lower()

    if unit.startswith("min"):
        return f"{max(1, value // 60)}h"
    if unit.startswith("h"):
        return f"{value}h"
    if unit.startswith("d"):
        return f"{value * 24}h"
    if unit.startswith("y"):
        return f"{value}y"
    return None


def clean_comment_text(raw_text):
    if not isinstance(raw_text, str):
        return None

    lines = [l.strip() for l in raw_text.splitlines() if l.strip()]
    cleaned = []

    for line in lines:
        l = line.lower()

        # UI junk
        if l in REDUNDANT_LINES:
            continue

        # vote counts
        if l.isdigit():
            continue

        # username + time line
        if META_PATTERN.search(line):
            continue

        # bullet characters
        if line in {"•", "â€¢"}:
            continue

        cleaned.append(line)

    return " ".join(cleaned).strip() if cleaned else None


def process_reddit_csv(df, text_col="text"):
    authors = []
    times = []
    cleaned_texts = []

    for text in df[text_col].fillna(""):
        match = META_PATTERN.search(text)

        if match:
            author = match.group("username")
            value = int(match.group("value"))
            unit = match.group("unit")
            time = normalize_time(value, unit)
        else:
            author = None
            time = None

        authors.append(author)
        times.append(time)
        cleaned_texts.append(clean_comment_text(text))

    df["author"] = authors
    df["time"] = times
    df[text_col] = cleaned_texts

    return df


# =====================================================
# MAIN
# =====================================================
if __name__ == "__main__":
    driver = setup_driver(args.headless)
    wait = WebDriverWait(driver, 12)

    print("➡️ Log in to Reddit manually (15s)")
    post_urls = google_search_reddit_posts(driver)
    all_comments = []
    for i, url in enumerate(post_urls):
        print(f"📄 Thread {i+1}/{len(post_urls)}")
        # Extract comments from this post
        new_comments = extract_comments(driver, url)
        all_comments.extend(new_comments)
        # Update progress with real-time comment count
        progress = 10 + ((i+1)/len(post_urls)*40)
        log_progress("RUNNING", progress, len(all_comments), 0, f"Thread {i+1}/{len(post_urls)}: {len(all_comments)} comments found")
        # Process all posts found by Google search

    df = pd.DataFrame(all_comments)
    df = process_reddit_csv(df)
    print(f"\n📊 Total comments collected: {len(df)}")
    log_progress("RUNNING", 50, len(df), 0, f"Collected {len(df)} comments")

    # =====================================================
    # AUTO REPLY (OPTIMIZED - GROUP BY POST)
    # =====================================================
    replied_users = set()
    reply_count = 0
    replies_data = []

    print("\n================ STARTING REPLIES ================\n")

    # Group comments by post_url to avoid navigating to same post multiple times
    posts_map = defaultdict(list)
    
    for _, row in df.iterrows():
        if row["author"] not in replied_users:
            posts_map[row["post_url"]].append(row)
    
    print(f"📊 Organized into {len(posts_map)} unique posts with potential comments")
    
    # Process each post once
    processed_posts = 0
    for post_url, comments in posts_map.items():
        if reply_count >= REPLY_LIMIT:
            break
        
        processed_posts += 1
        print(f"\n{'='*60}")
        print(f"📄 Post {processed_posts}/{len(posts_map)}")
        print(f"   🔗 {post_url[:80]}...")
        print(f"   💬 {len(comments)} potential comments")
        
        # Navigate to post once
        try:
            driver.get(post_url)
            time.sleep(6)
            scroll_page(driver, 3)
        except Exception as e:
            print(f"   ❌ Failed to load post: {e}")
            continue
        
        # Reply to multiple comments on this same post
        for comment_row in comments:
            if reply_count >= REPLY_LIMIT:
                break
            
            if comment_row["author"] in replied_users:
                continue
            
            print(f"\n   👤 @{comment_row['author']}")
            print(f"   💬 {comment_row['text'][:100]}...")
            
            # Generate reply
            reply = generate_reply(comment_row["author"], comment_row["text"])
            print(f"   🤖 {reply}")
            
            # Find comment on current page (no navigation needed - we're already here!)
            block = find_comment_by_author_and_text(driver, comment_row["author"], comment_row["text"])
            
            if not block:
                print(f"   ❌ Comment not found on page")
                replies_data.append({
                    "username": comment_row["author"],
                    "reply_text": reply,
                    "success": False
                })
                continue
            
            # Post reply to this comment
            try:
                print(f"   📍 Found comment, posting reply...")
                
                # Scroll into view
                driver.execute_script("arguments[0].scrollIntoView({block:'center'});", block)
                time.sleep(1)

                # Click Reply
                reply_btn = block.find_element(By.XPATH, ".//span[normalize-space()='Reply']/ancestor::button")
                driver.execute_script("arguments[0].click();", reply_btn)
                time.sleep(3)

                # Copy and paste reply
                pyperclip.copy(reply)
                
                actions = ActionChains(driver)
                actions.send_keys(Keys.TAB).pause(0.5)
                actions.send_keys(Keys.TAB).pause(0.5)
                actions.send_keys(Keys.TAB).perform()
                time.sleep(1)

                actions = ActionChains(driver)
                actions.key_down(Keys.CONTROL).send_keys("v").key_up(Keys.CONTROL).perform()
                time.sleep(2)

                # Submit
                actions = ActionChains(driver)
                actions.key_down(Keys.CONTROL).send_keys(Keys.ENTER).key_up(Keys.CONTROL).perform()
                time.sleep(2)

                print(f"   ✅ Reply posted successfully")
                
                replied_users.add(comment_row["author"])
                reply_count += 1
                
                replies_data.append({
                    "username": comment_row["author"],
                    "reply_text": reply,
                    "success": True
                })
                
                # Update progress
                progress = 50 + int((reply_count/REPLY_LIMIT if REPLY_LIMIT > 0 else 0) * 50)
                log_progress("RUNNING", progress, len(all_comments), reply_count, f"Replied to @{comment_row['author']}")
                
                # Delay before next reply
                if reply_count < REPLY_LIMIT:
                    print(f"   ⏳ Waiting {REPLY_DELAY}s before next reply...")
                    time.sleep(REPLY_DELAY)
                
            except Exception as e:
                print(f"   ❌ Reply failed: {e}")
                replies_data.append({
                    "username": comment_row["author"],
                    "reply_text": reply,
                    "success": False
                })
        
        # Update progress after each post
        progress_posts = 50 + int((processed_posts/len(posts_map)) * 25) + int((reply_count/REPLY_LIMIT if REPLY_LIMIT > 0 else 0) * 25)
        log_progress("RUNNING", min(progress_posts, 99), len(all_comments), reply_count, f"Processed {processed_posts}/{len(posts_map)} posts, {reply_count}/{REPLY_LIMIT} replies")

    print("\n🎉 DONE")
    log_progress("COMPLETED", 100, len(all_comments), reply_count, "Job completed")
    driver.quit()

    # Output JSON result for backend to parse
    # Calculate stats
    total_comments = len(df) if not df.empty else 0
    
    # Prepare comments data for output
    comments_data = []
    if not df.empty:
        for _, row in df.iterrows():
            comments_data.append({
                "platform": "Reddit",
                "post_url": row.get("post_url", ""),
                "username": row.get("author", ""),  # Map author to username
                "comment": row.get("text", ""),      # Map text to comment
                "time": row.get("time", "")
            })
    
    result = {
        "success": True,
        "jobId": args.job_id if hasattr(args, 'job_id') and args.job_id else "unknown",
        "platform": "REDDIT",
        "totalComments": total_comments,
        "totalReplies": reply_count,
        "comments": comments_data[:100],  # Limit to 100 for output
        "replies": replies_data
    }
    print("\n" + json.dumps(result))


