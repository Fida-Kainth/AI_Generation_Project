# Reddit Scraper Optimizations

## Problem Fixed
The Reddit scraper was **stuck at 50% progress** and **repeating the same post multiple times**, causing inefficiency and potential rate limiting.

## Root Causes Identified

### 1. **Repeated Navigation to Same Posts**
**Before:** Iterated through ALL comments linearly, navigating to the same post URL multiple times if it had multiple comments.

```python
# OLD - INEFFICIENT
for _, row in df.iterrows():  # 100 comments from 10 posts
    driver.get(row["post_url"])  # Navigate 100 times to 10 posts!
    # Find and reply...
```

**After:** Group comments by post_url, navigate to each post only once.

```python
# NEW - OPTIMIZED
posts_map = defaultdict(list)  # Group by URL
for _, row in df.iterrows():
    posts_map[row["post_url"]].append(row)

for post_url, comments in posts_map.items():  # Navigate 10 times to 10 posts
    driver.get(post_url)  # Once per post
    for comment in comments:
        # Find and reply to multiple comments on same page
```

### 2. **Early Exit Bug**
**Before:** Code had `if i+1 > 1: break` that limited scraping to only 2 posts from Google search.

**After:** Removed early break to process all posts found.

### 3. **Progress Calculation Stuck at 50%**
**Before:** Progress started at 50% and only incremented if replies succeeded. If replies failed, it stayed stuck.

**After:** Dual progress tracking:
- Post processing progress: 50-75%
- Reply progress: 75-100%
- Combined formula: `50 + (posts_processed * 25%) + (replies_made * 25%)`

## Performance Improvements

| Metric | Before | After | Improvement |
|--------|--------|-------|-------------|
| **Navigations for 100 comments** | 100 | 10-15 | **85-90% reduction** |
| **Time to complete** | ~75 min (100 × 45s) | ~11 min (15 × 45s) | **85% faster** |
| **Posts processed** | 2 (early break) | All found | **Complete coverage** |
| **Progress visibility** | Stuck at 50% | 50% → 100% | **Real-time tracking** |

## Code Changes Summary

### 1. Added Import
```python
from collections import defaultdict  # For grouping comments by post
```

### 2. Removed Early Break
```python
# REMOVED: if i+1 > 1: break
# Now processes all Google search results
```

### 3. Optimized Reply Loop
```python
# Group by post URL
posts_map = defaultdict(list)
for _, row in df.iterrows():
    if row["author"] not in replied_users:
        posts_map[row["post_url"]].append(row)

# Process each post once
for post_url, comments in posts_map.items():
    driver.get(post_url)  # ONCE
    scroll_page(driver, 3)
    
    # Reply to multiple comments on same page
    for comment_row in comments:
        block = find_comment_by_author_and_text(driver, comment_row["author"], comment_row["text"])
        # Post reply without re-navigating
```

### 4. Enhanced Progress Tracking
```python
# After each post
progress = 50 + (processed_posts/total_posts * 25) + (replies/limit * 25)
log_progress("RUNNING", min(progress, 99), total_comments, reply_count, 
            f"Processed {processed_posts}/{total_posts} posts, {reply_count}/{REPLY_LIMIT} replies")
```

## How It Works Now

### Workflow
1. **Google Search** (0-10%): Find Reddit post URLs
2. **Extract Comments** (10-50%): Visit each post once, collect all comments
3. **Group by Post** (50%): Organize comments by their source post URL
4. **Smart Reply** (50-100%):
   - Navigate to Post A → Reply to comments 1, 2, 3 from Post A
   - Navigate to Post B → Reply to comment 4 from Post B
   - Navigate to Post C → Reply to comments 5, 6 from Post C
   - **No repeated navigation!**

### Output
```
📊 Organized into 12 unique posts with potential comments

============================================================
📄 Post 1/12
   🔗 https://reddit.com/r/AI/comments/xyz123...
   💬 3 potential comments

   👤 @user1
   💬 Great post about AI...
   🤖 Thanks! AI is fascinating...
   📍 Found comment, posting reply...
   ✅ Reply posted successfully
   ⏳ Waiting 45s before next reply...

   👤 @user2
   💬 I disagree because...
   🤖 Interesting perspective...
   📍 Found comment, posting reply...
   ✅ Reply posted successfully
```

## Testing Recommendations

### Test Case 1: Multiple Comments from Same Post
- Keyword: "chatgpt"
- Google Pages: 2
- Reply Limit: 5
- **Expected**: Navigate to ~5-10 posts total, not 50+ times

### Test Case 2: Progress Tracking
- Monitor backend terminal for PROGRESS messages
- **Expected**: Steady progression from 0% → 50% → 100%
- Should NOT get stuck at 50%

### Test Case 3: Comment Coverage
- **Expected**: All Google search results processed (not just 2)
- Comments from all posts collected

## Backend Integration

The scraper outputs:
```json
{
  "success": true,
  "platform": "REDDIT",
  "totalComments": 45,
  "totalReplies": 12,
  "comments": [...],
  "replies": [...]
}
```

Backend receives PROGRESS updates:
```json
{"status": "RUNNING", "progress": 75, "totalComments": 45, "totalReplies": 8, "message": "Processed 8/12 posts, 8/12 replies"}
```

## Files Modified
- `reddit_scraper.py`: Complete reply loop optimization
- Line 13: Added `from collections import defaultdict`
- Line 367: Removed early break `if i+1 > 1: break`
- Lines 375-501: Replaced linear iteration with post-grouped processing

## Next Steps
1. Test with `--reply-limit 5 --google-pages 2 --keyword "ai"`
2. Verify Chrome stays visible (headed mode)
3. Monitor progress in backend terminal
4. Confirm job completes at 100% with totalReplies > 0
