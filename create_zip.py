import os
import zipfile
from datetime import datetime
from pathlib import Path

# Configuration
source_dir = r'f:\ai-marketing-agency-client-delivery'
timestamp = datetime.now().strftime('%Y-%m-%d_%H%M%S')
zip_name = f'ai-marketing-agency-delivery_{timestamp}.zip'
zip_path = rf'f:\{zip_name}'

# Directories and patterns to exclude
exclude_patterns = [
    'chrome_profile',
    'node_modules',
    '.next',
    'dist',
    '.git',
    '__pycache__',
    '.pytest_cache',
    'venv',
    'env'
]

def should_exclude(path):
    """Check if path should be excluded"""
    path_str = str(path).lower()
    for pattern in exclude_patterns:
        if pattern.lower() in path_str:
            return True
    return False

print(f"Creating zip archive: {zip_path}")
print(f"Source directory: {source_dir}")
print(f"Excluding patterns: {', '.join(exclude_patterns)}")
print("\nProcessing files...")

file_count = 0
excluded_count = 0

with zipfile.ZipFile(zip_path, 'w', zipfile.ZIP_DEFLATED, compresslevel=6) as zipf:
    for root, dirs, files in os.walk(source_dir):
        # Remove excluded directories from dirs to prevent walking into them
        dirs[:] = [d for d in dirs if not should_exclude(os.path.join(root, d))]
        
        for file in files:
            file_path = os.path.join(root, file)
            
            if should_exclude(file_path):
                excluded_count += 1
                continue
            
            # Calculate relative path
            rel_path = os.path.relpath(file_path, source_dir)
            
            # Add to zip
            zipf.write(file_path, rel_path)
            file_count += 1
            
            if file_count % 100 == 0:
                print(f"  Added {file_count} files...")

print(f"\n✅ Zip created successfully!")
print(f"📦 Location: {zip_path}")
print(f"📄 Files included: {file_count}")
print(f"🚫 Files excluded: {excluded_count}")

# Get zip file size
zip_size_mb = os.path.getsize(zip_path) / (1024 * 1024)
print(f"💾 Size: {zip_size_mb:.2f} MB")
