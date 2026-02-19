"""
AI Keyword Growth - Streamlit Dashboard
Multi-Platform Social Media Monitoring & Engagement
Supports: Facebook, LinkedIn, Reddit, Twitter

Version: 2.0.0 - Integrated Multi-Platform
"""

import streamlit as st
import pandas as pd
import time
import os
from datetime import datetime, timedelta
from dotenv import load_dotenv

# Import custom modules
from modules.scanner import MultiPlatformScanner
from modules.charts import ChartGenerator
from modules.llm import ReplyGenerator

# Load environment variables
load_dotenv()

# =====================================================
# PAGE CONFIGURATION
# =====================================================
st.set_page_config(
    page_title="AI Keyword Growth - Multi-Platform",
    page_icon="🚀",
    layout="wide",
    initial_sidebar_state="expanded"
)

# Custom CSS
st.markdown("""
<style>
    :root {
        --primary: #6366f1;
        --success: #10b981;
        --warning: #f59e0b;
        --danger: #ef4444;
    }
    
    [data-testid="stMetricValue"] {
        font-size: 2rem;
        font-weight: 700;
    }
    
    .stButton>button {
        border-radius: 8px;
        font-weight: 600;
        transition: all 0.3s;
    }
    
    .stButton>button:hover {
        transform: translateY(-2px);
        box-shadow: 0 4px 12px rgba(99, 102, 241, 0.4);
    }
    
    .step-card {
        padding: 20px;
        border-radius: 12px;
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        color: white;
        margin: 10px 0;
    }
    
    .platform-badge {
        display: inline-block;
        padding: 5px 15px;
        border-radius: 20px;
        margin: 5px;
        font-weight: 600;
    }
</style>
""", unsafe_allow_html=True)

# =====================================================
# SESSION STATE
# =====================================================
def init_session_state():
    defaults = {
        'mentions': pd.DataFrame(),
        'scanner': None,
        'reply_generator': None,
        'chart_generator': ChartGenerator(),
        'scanning': False,
        'current_step': 0,
        'scan_results': {},
        'groq_api_key': os.getenv('GROQ_API_KEY', ''),
        'keyword': '',
        'selected_platforms': ['Facebook'],
        'google_pages': 3,
        'replied_users': set(),
        'replies_sent': 0,
        'replies_failed': 0,
        'pending_replies': [],
        'scan_history': []
    }
    
    for key, value in defaults.items():
        if key not in st.session_state:
            st.session_state[key] = value

init_session_state()

# =====================================================
# SIDEBAR
# =====================================================
def render_sidebar():
    st.sidebar.title("🚀 AI Keyword Growth v2.0")
    st.sidebar.markdown("**Multi-Platform Edition**")
    st.sidebar.markdown("---")
    
    # API Key
    st.sidebar.subheader("⚙️ Configuration")
    api_key = st.sidebar.text_input(
        "Groq API Key",
        value=st.session_state.groq_api_key,
        type="password",
        help="Required for AI reply generation"
    )
    
    if api_key != st.session_state.groq_api_key:
        st.session_state.groq_api_key = api_key
        st.session_state.reply_generator = None
    
    st.sidebar.markdown("---")
    
    # Keyword
    st.sidebar.subheader("🔍 Search Configuration")
    st.session_state.keyword = st.sidebar.text_input(
        "Keyword to Monitor",
        value=st.session_state.keyword,
        placeholder="e.g., pizza, AI, fitness"
    )
    
    # Platform Selection
    st.sidebar.subheader("📱 Select Platforms")
    
    platforms = []
    col1, col2 = st.sidebar.columns(2)
    
    with col1:
        if st.checkbox("Facebook", value='Facebook' in st.session_state.selected_platforms):
            platforms.append('Facebook')
        if st.checkbox("LinkedIn", value='LinkedIn' in st.session_state.selected_platforms):
            platforms.append('LinkedIn')
    
    with col2:
        if st.checkbox("Reddit", value='Reddit' in st.session_state.selected_platforms):
            platforms.append('Reddit')
        if st.checkbox("Twitter", value='Twitter' in st.session_state.selected_platforms):
            platforms.append('Twitter')
    
    st.session_state.selected_platforms = platforms
    
    # Show selected
    if platforms:
        st.sidebar.success(f"✅ {len(platforms)} platform(s) selected")
    else:
        st.sidebar.warning("⚠️ No platforms selected")
    
    st.sidebar.markdown("---")
    
    # Scan Settings
    st.sidebar.subheader("🎯 Scan Settings")
    st.session_state.google_pages = st.sidebar.slider(
        "Google Pages per Platform",
        min_value=1,
        max_value=10,
        value=3
    )
    
    st.sidebar.markdown("---")
    
    # Action Buttons
    if st.sidebar.button("🔍 Start Multi-Platform Scan", 
                         disabled=st.session_state.scanning or not st.session_state.keyword,
                         use_container_width=True):
        if not st.session_state.groq_api_key:
            st.sidebar.error("❌ Please enter Groq API key")
        elif not st.session_state.selected_platforms:
            st.sidebar.error("❌ Please select at least one platform")
        else:
            start_multi_platform_scan()
    
    if st.sidebar.button("⏹️ Stop Scan", 
                         disabled=not st.session_state.scanning,
                         use_container_width=True):
        st.session_state.scanning = False
        st.sidebar.success("✅ Scan stopped")
    
    if st.sidebar.button("🗑️ Clear All Data", use_container_width=True):
        st.session_state.mentions = pd.DataFrame()
        st.session_state.scan_results = {}
        st.session_state.pending_replies = []
        st.session_state.replied_users = set()
        st.session_state.current_step = 0
        st.sidebar.success("✅ Data cleared")
        st.rerun()
    
    st.sidebar.markdown("---")
    st.sidebar.caption("© 2026 AI Keyword Growth")

# =====================================================
# STEP-BY-STEP SCANNING
# =====================================================
def start_multi_platform_scan():
    """Initialize multi-platform scanning"""
    st.session_state.scanning = True
    st.session_state.current_step = 0
    st.session_state.scan_results = {}
    
    # Initialize scanner
    if st.session_state.scanner is None:
        try:
            st.session_state.scanner = MultiPlatformScanner()
            st.session_state.scanner.setup_driver()
        except Exception as e:
            st.error(f"❌ Failed to initialize Chrome: {e}")
            st.session_state.scanning = False
            return
    
    # Initialize reply generator
    if st.session_state.reply_generator is None:
        st.session_state.reply_generator = ReplyGenerator(st.session_state.groq_api_key)
    
    st.rerun()

def render_step_by_step_scanning():
    """Render step-by-step scanning interface"""
    
    if not st.session_state.scanning:
        return
    
    st.markdown("## 🔄 Multi-Platform Scan in Progress")
    st.markdown("---")
    
    platforms = st.session_state.selected_platforms
    keyword = st.session_state.keyword
    
    # Progress overview
    total_steps = len(platforms)
    current_platform_idx = st.session_state.current_step
    
    # Overall progress
    overall_progress = st.progress(0)
    overall_status = st.empty()
    
    if current_platform_idx < total_steps:
        platform = platforms[current_platform_idx]
        
        overall_status.markdown(f"### 📊 Scanning {platform} ({current_platform_idx + 1}/{total_steps})")
        overall_progress.progress((current_platform_idx) / total_steps)
        
        # Platform-specific progress
        st.markdown(f"#### {platform} - Keyword: '{keyword}'")
        
        platform_progress = st.progress(0)
        platform_status = st.empty()
        
        # Define progress callback
        def progress_callback(current, total, message):
            platform_status.text(message)
            if total > 0:
                platform_progress.progress(current / total)
        
        # Scan this platform
        try:
            df = st.session_state.scanner.scan_platform(
                keyword=keyword,
                platform=platform.lower(),
                max_pages=st.session_state.google_pages,
                progress_callback=progress_callback
            )
            
            st.session_state.scan_results[platform] = df
            
            if not df.empty:
                st.success(f"✅ {platform}: Found {len(df)} comments!")
                
                # Preview
                with st.expander(f"📄 Preview {platform} Results"):
                    st.dataframe(df[['username', 'comment', 'time_raw']].head(10), use_container_width=True)
            else:
                st.warning(f"⚠️ {platform}: No comments found")
            
            # Move to next platform
            st.session_state.current_step += 1
            time.sleep(2)
            st.rerun()
            
        except Exception as e:
            st.error(f"❌ Error scanning {platform}: {e}")
            st.session_state.current_step += 1
            time.sleep(2)
            st.rerun()
    
    else:
        # All platforms scanned
        overall_progress.progress(1.0)
        overall_status.markdown("### ✅ All Platforms Scanned!")
        
        # Combine all results
        all_dfs = []
        for platform, df in st.session_state.scan_results.items():
            if not df.empty:
                all_dfs.append(df)
        
        if all_dfs:
            combined_df = pd.concat(all_dfs, ignore_index=True)
            st.session_state.mentions = combined_df
            
            st.success(f"🎉 Total: {len(combined_df)} comments from {len(all_dfs)} platforms!")
            
            # Summary
            st.markdown("### 📊 Scan Summary")
            summary_cols = st.columns(len(st.session_state.scan_results))
            
            for i, (platform, df) in enumerate(st.session_state.scan_results.items()):
                with summary_cols[i]:
                    st.metric(platform, len(df) if not df.empty else 0)
        else:
            st.warning("No comments found across any platform")
        
        st.session_state.scanning = False
        time.sleep(3)
        st.rerun()

# =====================================================
# MAIN DASHBOARD
# =====================================================
def render_dashboard():
    st.title("📊 AI Keyword Growth Dashboard")
    st.markdown("**Multi-Platform Social Media Monitoring**")
    st.markdown("---")
    
    # Metrics
    col1, col2, col3, col4 = st.columns(4)
    
    total_mentions = len(st.session_state.mentions)
    platforms_scanned = len(st.session_state.scan_results)
    
    with col1:
        st.metric("Total Mentions", total_mentions)
    
    with col2:
        st.metric("Platforms Scanned", platforms_scanned)
    
    with col3:
        st.metric("Replies Sent", st.session_state.replies_sent)
    
    with col4:
        success_rate = 100 if st.session_state.replies_sent > 0 else 0
        st.metric("Success Rate", f"{success_rate}%")
    
    st.markdown("---")
    
    # Step-by-step scanning interface
    if st.session_state.scanning:
        render_step_by_step_scanning()
        return
    
    # Results view
    if not st.session_state.mentions.empty:
        render_results_view()
    else:
        st.info("👋 No data yet. Configure settings in sidebar and click 'Start Multi-Platform Scan'")

def render_results_view():
    """Render results and analytics"""
    
    # Charts
    col1, col2 = st.columns(2)
    
    with col1:
        # Platform distribution
        if 'platform' in st.session_state.mentions.columns:
            fig = st.session_state.chart_generator.platform_distribution(
                st.session_state.mentions
            )
            st.plotly_chart(fig, use_container_width=True)
    
    with col2:
        # Time distribution (if available)
        fig = st.session_state.chart_generator.mentions_over_time(
            st.session_state.mentions,
            hours=24
        )
        st.plotly_chart(fig, use_container_width=True)
    
    st.markdown("---")
    
    # Mentions Feed
    st.subheader("📱 Mentions Feed")
    
    # Filters
    col1, col2, col3 = st.columns(3)
    
    with col1:
        if 'platform' in st.session_state.mentions.columns:
            platform_filter = st.multiselect(
                "Filter by Platform",
                st.session_state.mentions['platform'].unique(),
                default=st.session_state.mentions['platform'].unique()
            )
        else:
            platform_filter = []
    
    with col2:
        sort_by = st.selectbox("Sort By", ["Newest First", "Oldest First"])
    
    with col3:
        limit = st.number_input("Show", min_value=10, max_value=500, value=50)
    
    # Apply filters
    df_filtered = st.session_state.mentions.copy()
    
    if platform_filter and 'platform' in df_filtered.columns:
        df_filtered = df_filtered[df_filtered['platform'].isin(platform_filter)]
    
    if 'timestamp' in df_filtered.columns:
        df_filtered = df_filtered.sort_values(
            'timestamp',
            ascending=(sort_by == "Oldest First")
        )
    
    df_filtered = df_filtered.head(limit)
    
    # Display
    st.dataframe(
        df_filtered[['platform', 'username', 'comment', 'time_raw', 'post_url']],
        use_container_width=True,
        height=400
    )
    
    # Reply Generation
    st.markdown("---")
    st.subheader("💬 Generate AI Replies")
    
    for idx, row in df_filtered.head(10).iterrows():
        with st.expander(f"👤 {row['username']} ({row.get('platform', 'Unknown')})"):
            st.markdown(f"**Comment:** {row['comment']}")
            st.markdown(f"**Platform:** {row.get('platform', 'Unknown')}")
            st.markdown(f"**URL:** [{row['post_url'][:50]}...]({row['post_url']})")
            
            col1, col2 = st.columns([2, 1])
            
            with col1:
                if st.button(f"🤖 Generate Reply", key=f"gen_{idx}"):
                    if st.session_state.reply_generator:
                        with st.spinner("Generating..."):
                            reply = st.session_state.reply_generator.generate_reply(
                                username=row['username'],
                                comment=row['comment'],
                                style='casual'
                            )
                            
                            if reply:
                                st.success(f"**Generated:** {reply}")
                                st.session_state.pending_replies.append({
                                    'username': row['username'],
                                    'comment': row['comment'],
                                    'reply': reply,
                                    'platform': row.get('platform', 'Unknown'),
                                    'post_url': row['post_url']
                                })
                            else:
                                st.error("Failed to generate reply")
                    else:
                        st.error("API key not configured")
            
            with col2:
                if row['username'] in st.session_state.replied_users:
                    st.success("✅ Replied")

    # Pending Replies
    if st.session_state.pending_replies:
        st.markdown("---")
        st.subheader("⏳ Pending Replies")
        
        for i, pending in enumerate(st.session_state.pending_replies):
            with st.container():
                col1, col2, col3 = st.columns([3, 1, 1])
                
                with col1:
                    st.markdown(f"**{pending['platform']} - {pending['username']}**")
                    st.markdown(f"Reply: _{pending['reply']}_")
                
                with col2:
                    if st.button("✅ Approve", key=f"approve_{i}"):
                        st.session_state.replies_sent += 1
                        st.session_state.replied_users.add(pending['username'])
                        st.session_state.pending_replies.pop(i)
                        st.success("Approved!")
                        st.rerun()
                
                with col3:
                    if st.button("❌ Reject", key=f"reject_{i}"):
                        st.session_state.pending_replies.pop(i)
                        st.rerun()

# =====================================================
# MAIN APP
# =====================================================
def main():
    render_sidebar()
    render_dashboard()

if __name__ == "__main__":
    main()
