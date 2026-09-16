const fs = require('fs');
const path = require('path');

function walkDir(dir, callback) {
    fs.readdirSync(dir).forEach(f => {
        let dirPath = path.join(dir, f);
        let isDirectory = fs.statSync(dirPath).isDirectory();
        isDirectory ? walkDir(dirPath, callback) : callback(path.join(dir, f));
    });
}

const apiCalls = [];

walkDir('src', function(filePath) {
    if (filePath.endsWith('.js') || filePath.endsWith('.jsx')) {
        const content = fs.readFileSync(filePath, 'utf-8');
        
        // Find axios calls
        const axiosRegex = /axios\.(get|post|put|delete|patch)\s*\(\s*[\`\"'](.*?)[\`\"']/gi;
        let match;
        while ((match = axiosRegex.exec(content)) !== null) {
            apiCalls.push({ file: filePath, url: match[2], method: match[1].toUpperCase() });
        }
        
        // Find fetch calls
        const fetchRegex = /fetch\s*\(\s*[\`\"'](.*?)[\`\"'].*?(?:method\s*:\s*['\"](.*?)['\"])?/gsi;
        while ((match = fetchRegex.exec(content)) !== null) {
            apiCalls.push({ file: filePath, url: match[1], method: match[2] || 'GET' });
        }
        
        // find literal strings with ${apiUrl}
        const apiUrlRegex = /[\`\"']\$\{apiUrl\}(.*?)[\`\"']/g;
        while ((match = apiUrlRegex.exec(content)) !== null) {
            apiCalls.push({ file: filePath, url: `\${apiUrl}${match[1]}`, method: 'UNKNOWN' });
        }
    }
});

const grouped = apiCalls.reduce((acc, curr) => {
    if (!acc[curr.url]) acc[curr.url] = [];
    acc[curr.url].push(`${curr.method} in ${curr.file}`);
    return acc;
}, {});

fs.writeFileSync('apiCalls.json', JSON.stringify(grouped, null, 2));
