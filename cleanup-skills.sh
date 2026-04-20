#!/bin/bash

# Clean Skills Folders from Git Tracking
# This script removes AI agent skills folders from git tracking
# while keeping the local files intact

echo "🧹 Cleaning AI Agent Skills from Git Tracking..."
echo ""

# Change to repository directory
cd "$(dirname "$0")"

# List of skills folders to remove from git
skills_folders=(
    ".agents"
    ".augment"
    ".claude"
    ".codebuddy"
    ".codex"
    ".commandcode"
    ".continue"
    ".cortex"
    ".crush"
    ".cursor"
    ".factory"
    ".gemini"
    ".goose"
    ".iflow"
    ".junie"
    ".kilocode"
    ".kiro"
    ".kode"
    ".mcpjam"
    ".mux"
    ".neovate"
    ".opencode"
    ".openhands"
    ".pi"
    ".pochi"
    ".qoder"
    ".qwen"
    ".roo"
    ".specify"
    ".trae"
    ".trae-cn"
    ".vibe"
    ".windsurf"
    ".zencoder"
    ".adal"
    "skills"
)

files_removed=0
folders_not_tracked=0

# Remove each folder from git tracking
for folder in "${skills_folders[@]}"; do
    if [ -d "$folder" ] || [ -f "$folder" ]; then
        echo "  Checking: $folder"
        
        # Try to remove from git tracking
        if git rm -r --cached "$folder" &> /dev/null; then
            echo "    ✅ Removed from git tracking"
            ((files_removed++))
        else
            echo "    ℹ️  Not tracked by git"
            ((folders_not_tracked++))
        fi
    fi
done

# Remove skills-lock.json if it exists
if [ -f "skills-lock.json" ]; then
    echo "  Checking: skills-lock.json"
    if git rm --cached skills-lock.json &> /dev/null; then
        echo "    ✅ Removed from git tracking"
        ((files_removed++))
    else
        echo "    ℹ️  Not tracked by git"
        ((folders_not_tracked++))
    fi
fi

echo ""
echo "📊 Summary:"
echo "  Folders/files removed from git: $files_removed"
echo "  Already not tracked: $folders_not_tracked"

if [ $files_removed -gt 0 ]; then
    echo ""
    echo "✅ Changes staged! Now commit with:"
    echo "   git add .gitignore"
    echo "   git commit -m 'chore: add AI agent skills folders to gitignore'"
    echo ""
    echo "📝 Current staged changes:"
    git status --short
else
    echo ""
    echo "ℹ️  No files were tracked by git."
    echo "   You can still commit the .gitignore update:"
    echo "   git add .gitignore"
    echo "   git commit -m 'chore: add AI agent skills folders to gitignore'"
fi

echo ""
echo "🎯 Next Steps:"
echo "   1. Review the changes with: git status"
echo "   2. Commit the changes"
echo "   3. Push to remote: git push"
