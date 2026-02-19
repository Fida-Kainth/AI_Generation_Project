import undetected_chromedriver as uc
from selenium.webdriver.common.by import By
from selenium.webdriver.common.keys import Keys
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC
import time, os, re
import pandas as pd
from groq import Groq

# =====================================================
# USER INPUT
# =====================================================
GROQ_API_KEY = input("Enter Groq API Key: ").strip()
REPLY_LIMIT = int(input("Total users to reply to (GLOBAL): "))
KEYWORD = input("Enter keyword (e.g. AI): ").strip()
GOOGLE_PAGES = int(input("How many Google pages to scrape? "))

groq = Groq(api_key=GROQ_API_KEY)

BASE_DIR = os.getcwd()
PROFILE_DIR = os.path.join(BASE_DIR, "chrome_profile")

REPLY_DELAY = 60  # ⚠️ DO NOT LOWER FOR TWITTER

# =====================================================
# DRIVER
# =====================================================
def setup_driver():
    options = uc.ChromeOptions()
    options.add_argument("--start-maximized")
    options.add_argument(f"--user-data-dir={PROFILE_DIR}")
    options.add_argument("--disable-blink-features=AutomationControlled")
    driver = uc.Chrome(options=options)

    driver.execute_script(
        "Object.defineProperty(navigator,'webdriver',{get:()=>undefined})"
    )
    return driver

# =====================================================
# GOOGLE SEARCH (TWITTER/X STATUS ONLY)
# =====================================================
def google_search(driver):
    driver.get("https://www.google.com")
    time.sleep(3)

    try:
        driver.find_element(By.XPATH, "//button[contains(text(),'Accept')]").click()
    except:
        pass

    q = driver.find_element(By.NAME, "q")
    # 🔥 FIXED: Search both twitter.com AND x.com
    q.send_keys(f'(site:twitter.com OR site:x.com) "{KEYWORD}" "status"')
    q.send_keys(Keys.RETURN)
    time.sleep(4)

    links = set()

    for _ in range(GOOGLE_PAGES):
        for a in driver.find_elements(By.XPATH, "//a[@href]"):
            href = a.get_attribute("href")
            # 🔥 FIXED: Accept both twitter.com and x.com
            if (
                href
                and ("/status/" in href)
                and ("twitter.com" in href or "x.com" in href)
            ):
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

# =====================================================
# SCROLL TO LOAD REPLIES (IMPROVED)
# =====================================================
def load_all_replies(driver, max_rounds=30):
    """🔥 FIXED: More aggressive scrolling with better detection"""
    last_count = 0
    no_change_count = 0

    for i in range(max_rounds):
        # Scroll more aggressively (1200px instead of 800px)
        driver.execute_script("window.scrollBy(0, 1200);")
        time.sleep(2)  # Increased wait time

        replies = driver.find_elements(
            By.XPATH, "//article[@data-testid='tweet']"
        )

        if len(replies) == last_count:
            no_change_count += 1
            # Stop if no new content after 3 consecutive scrolls
            if no_change_count >= 3:
                break
        else:
            no_change_count = 0
            
        last_count = len(replies)
        
        # Extra scroll to bottom every 5 rounds
        if i % 5 == 0:
            driver.execute_script("window.scrollTo(0, document.body.scrollHeight);")
            time.sleep(1)

    return replies

# =====================================================
# PARSE REPLIES (NO ELEMENT STORAGE)
# =====================================================
def parse_replies(blocks, url):
    """🔥 FIXED: Don't store WebElements to avoid stale references"""
    data = []

    for block in blocks:
        try:
            username = block.find_element(
                By.XPATH,
                ".//div[@dir='ltr']/span"
            ).text.strip()

            comment = block.find_element(
                By.XPATH,
                ".//div[@data-testid='tweetText']"
            ).text.strip()

            time_raw = block.find_element(
                By.XPATH,
                ".//time"
            ).get_attribute("datetime")

            if len(comment) < 5:
                continue

            data.append({
                "post_url": url,
                "username": username,
                "comment": comment,
                "time": time_raw
                # 🔥 REMOVED: 'block' element to prevent stale element issues
            })

        except:
            continue

    return data

# =====================================================
# LLM
# =====================================================
def generate_reply(username, comment):
    prompt = f"""
Reply casually and naturally to this Twitter reply.

User: {username}
Reply: {comment}

One short sentence. Human. No emojis. No links.
"""
    r = groq.chat.completions.create(
        model="llama-3.3-70b-versatile",
        messages=[{"role": "user", "content": prompt}],
        temperature=0.6
    )
    return r.choices[0].message.content.strip()

# =====================================================
# POST REPLY (TWITTER/X) - DATETIME-BASED
# =====================================================
def open_reply_modal(driver, time_raw):
    """Find and click the tweet by its datetime to open reply modal"""
    xpath = f"//article[@data-testid='tweet'][.//time[@datetime='{time_raw}']]"

    WebDriverWait(driver, 20).until(
        EC.presence_of_element_located((By.XPATH, xpath))
    )

    block = driver.find_element(By.XPATH, xpath)

    driver.execute_script(
        "arguments[0].scrollIntoView({block:'center'});", block
    )
    time.sleep(1)

    # Click the article to open reply modal
    driver.execute_script("arguments[0].click();", block)
    time.sleep(4)

def type_reply(driver, text):
    """Type the reply text into the editor"""
    editor = WebDriverWait(driver, 20).until(
        EC.presence_of_element_located(
            (By.XPATH, "//div[@contenteditable='true' and @role='textbox']")
        )
    )

    editor.click()
    time.sleep(0.5)

    # Type character by character for human-like behavior
    for ch in text:
        editor.send_keys(ch)
        time.sleep(0.03)

    # Force React to notice input
    driver.execute_script("""
        arguments[0].dispatchEvent(
            new InputEvent('input', { bubbles: true })
        );
    """, editor)

    time.sleep(1)

def submit_reply(driver):
    """Submit the reply"""
    # Try both possible submit buttons
    for testid in ["tweetButton", "tweetButtonInline"]:
        try:
            btn = WebDriverWait(driver, 10).until(
                EC.element_to_be_clickable(
                    (By.XPATH, f"//button[@data-testid='{testid}']")
                )
            )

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

def post_reply(driver, time_raw, reply_text):
    """Main function to post a reply using datetime to find tweet"""
    try:
        open_reply_modal(driver, time_raw)
        type_reply(driver, reply_text)
        submit_reply(driver)
        return True
    except Exception as e:
        print("❌ Reply failed:", e)
        return False

# =====================================================
# HELPER: LOAD ALL COMMENTS BEFORE REPLYING
# =====================================================
def load_all_comments_before_reply(driver, max_rounds=30):
    """Scroll to load all comments on a tweet page before replying"""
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
driver = setup_driver()
print("➡️ Login to Twitter/X manually in the browser window")
print("⏳ You have 20 seconds...")
time.sleep(20)

print("\n🔍 Starting Google search...")
urls = google_search(driver)
print(f"🔗 Found {len(urls)} tweets\n")

all_replies = []

# Scraping phase
for i, url in enumerate(urls, 1):
    print(f"📄 Processing tweet {i}/{len(urls)}")
    print(f"   URL: {url}")
    
    driver.get(url)
    time.sleep(6)

    blocks = load_all_replies(driver)
    print(f"   ➜ Loaded {len(blocks)} tweet blocks")

    parsed = parse_replies(blocks, url)
    print(f"   ➜ Parsed {len(parsed)} valid replies")

    all_replies.extend(parsed)

df = pd.DataFrame(all_replies)
print(f"\n✅ TOTAL REPLIES EXTRACTED: {len(df)}")
print(f"📊 Sample data:\n{df.head()}\n")

# =====================================================
# AUTO REPLY PHASE
# =====================================================
print(f"\n🤖 Starting auto-reply phase (limit: {REPLY_LIMIT})")
print("=" * 60)

reply_count = 0

for idx, row in df.iterrows():

    if reply_count >= REPLY_LIMIT:
        print(f"\n✅ Reached reply limit ({REPLY_LIMIT})")
        break

    print(f"\n[{reply_count + 1}/{REPLY_LIMIT}] Preparing reply to @{row['username']}")
    print(f"   Comment: {row['comment'][:80]}...")

    # Generate AI reply
    reply_text = generate_reply(row["username"], row["comment"])
    print(f"   💬 Reply: {reply_text}")

    # Navigate to the post
    driver.get(row["post_url"])
    time.sleep(5)
    
    # Load all comments first to ensure tweet is in DOM
    print("   ⏳ Loading comments...")
    load_all_comments_before_reply(driver)

    # Post reply using datetime to find the specific tweet
    print("   📤 Posting reply...")
    if post_reply(driver, row["time"], reply_text):
        reply_count += 1
        print(f"   ✅ Reply posted successfully!")
        print(f"   ⏰ Waiting {REPLY_DELAY} seconds before next reply...")
        time.sleep(REPLY_DELAY)
    else:
        print("   ⚠️ Reply failed, skipping to next user")
        time.sleep(10)

print("\n" + "=" * 60)
print(f"🎉 DONE - Posted {reply_count} replies out of {len(df)} total comments")
driver.quit()
