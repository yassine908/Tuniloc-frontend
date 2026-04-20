# Clean Skills Folders from Git Tracking
# This script removes AI agent skills folders from git tracking
# while keeping the local files intact

Write-Host "🧹 Cleaning AI Agent Skills from Git Tracking..." -ForegroundColor Cyan
Write-Host ""

# Change to repository directory
Set-Location "c:\xampp\htdocs\Tuniloc\Tuniloc-frontend"

# List of skills folders to remove from git
$skillsFolders = @(
    ".agents",
    ".augment",
    ".claude",
    ".codebuddy",
    ".codex",
    ".commandcode",
    ".continue",
    ".cortex",
    ".crush",
    ".cursor",
    ".factory",
    ".gemini",
    ".goose",
    ".iflow",
    ".junie",
    ".kilocode",
    ".kiro",
    ".kode",
    ".mcpjam",
    ".mux",
    ".neovate",
    ".opencode",
    ".openhands",
    ".pi",
    ".pochi",
    ".qoder",
    ".qwen",
    ".roo",
    ".specify",
    ".trae",
    ".trae-cn",
    ".vibe",
    ".windsurf",
    ".zencoder",
    ".adal",
    "skills"
)

$filesRemoved = 0
$foldersNotTracked = 0

# Remove each folder from git tracking
foreach ($folder in $skillsFolders) {
    if (Test-Path $folder) {
        Write-Host "  Checking: $folder" -ForegroundColor Gray
        
        # Try to remove from git tracking
        $output = git rm -r --cached $folder 2>&1
        
        if ($LASTEXITCODE -eq 0) {
            Write-Host "    ✅ Removed from git tracking" -ForegroundColor Green
            $filesRemoved++
        } else {
            Write-Host "    ℹ️  Not tracked by git" -ForegroundColor Yellow
            $foldersNotTracked++
        }
    }
}

# Remove skills-lock.json if it exists
if (Test-Path "skills-lock.json") {
    Write-Host "  Checking: skills-lock.json" -ForegroundColor Gray
    $output = git rm --cached skills-lock.json 2>&1
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host "    ✅ Removed from git tracking" -ForegroundColor Green
        $filesRemoved++
    } else {
        Write-Host "    ℹ️  Not tracked by git" -ForegroundColor Yellow
        $foldersNotTracked++
    }
}

Write-Host ""
Write-Host "📊 Summary:" -ForegroundColor Cyan
Write-Host "  Folders/files removed from git: $filesRemoved" -ForegroundColor Green
Write-Host "  Already not tracked: $foldersNotTracked" -ForegroundColor Yellow

if ($filesRemoved -gt 0) {
    Write-Host ""
    Write-Host "✅ Changes staged! Now commit with:" -ForegroundColor Green
    Write-Host "   git add .gitignore" -ForegroundColor White
    Write-Host "   git commit -m 'chore: add AI agent skills folders to gitignore'" -ForegroundColor White
    Write-Host ""
    Write-Host "📝 Current staged changes:" -ForegroundColor Cyan
    git status --short
} else {
    Write-Host ""
    Write-Host "ℹ️  No files were tracked by git." -ForegroundColor Yellow
    Write-Host "   You can still commit the .gitignore update:" -ForegroundColor White
    Write-Host "   git add .gitignore" -ForegroundColor White
    Write-Host "   git commit -m 'chore: add AI agent skills folders to gitignore'" -ForegroundColor White
}

Write-Host ""
Write-Host "🎯 Next Steps:" -ForegroundColor Cyan
Write-Host "   1. Review the changes with: git status" -ForegroundColor White
Write-Host "   2. Commit the changes" -ForegroundColor White
Write-Host "   3. Push to remote: git push" -ForegroundColor White
