const fs = require('fs');
const path = require('path');

console.log("=== 1. SCANNING BROWSER DEPENDENCIES ===");

const referencedFiles = new Set(['index.html']);
const referencedDirs = new Set();
const dynamicPaths = new Set();

// 1. Scan index.html
if (fs.existsSync('index.html')) {
    const indexHtml = fs.readFileSync('index.html', 'utf8');
    
    // match src="..."
    const srcMatches = indexHtml.matchAll(/src="([^"]+)"/g);
    for (const m of srcMatches) {
        referencedFiles.add(m[1].split('?')[0]);
    }
    
    // match href="..."
    const hrefMatches = indexHtml.matchAll(/href="([^"]+)"/g);
    for (const m of hrefMatches) {
        const href = m[1].split('?')[0];
        if (!href.startsWith('http') && !href.startsWith('#') && !href.startsWith('data:')) {
            referencedFiles.add(href);
        }
    }
}

// 2. Scan css files for url(...)
function scanCss(filePath) {
    if (!fs.existsSync(filePath)) return;
    const content = fs.readFileSync(filePath, 'utf8');
    const urlMatches = content.matchAll(/url\(['"]?([^'")]+)['"]?\)/g);
    for (const m of urlMatches) {
        const u = m[1].split('?')[0];
        if (!u.startsWith('data:') && !u.startsWith('http')) {
            const resolved = path.join(path.dirname(filePath), u).replace(/\\/g, '/');
            referencedFiles.add(resolved);
        }
    }
}

// Find css files
function getFiles(dir, extList, fileList = []) {
    if (!fs.existsSync(dir)) return fileList;
    fs.readdirSync(dir).forEach(file => {
        const fp = path.join(dir, file);
        if (file === 'dist' || file === 'backup' || file === 'reports' || file === '_import' || file === '.git' || file === 'node_modules' || file === 'tailwind-src.css') return;
        if (fs.statSync(fp).isDirectory()) {
            getFiles(fp, extList, fileList);
        } else if (extList.some(ext => fp.endsWith(ext))) {
            fileList.push(fp);
        }
    });
    return fileList;
}

const cssFiles = getFiles('.', ['.css']);
cssFiles.forEach(f => {
    referencedFiles.add(f.replace(/\\/g, '/'));
    scanCss(f);
});

// 3. Scan js files for fetch(), img/, json, etc.
const jsFiles = getFiles('js', ['.js']);
jsFiles.forEach(f => {
    referencedFiles.add(f.replace(/\\/g, '/'));
    const content = fs.readFileSync(f, 'utf8');
    
    // match string literals that look like file paths (e.g. 'ITEMS_SUMMARY.json', 'img/...', etc.)
    const strMatches = content.matchAll(/['"]([^'"]+\.(json|png|jpg|webp|svg|css|js))['"]/g);
    for (const m of strMatches) {
        const p = m[1].trim();
        if (!p.startsWith('http') && !p.includes('//')) {
            referencedFiles.add(p);
        }
    }
    
    // Dynamic path patterns
    if (content.includes('fetch(') || content.includes('img/') || content.includes('${')) {
        dynamicPaths.add(`${f}: contains dynamic asset loading or template literals`);
    }
});

// Always include standard browser assets if present
['ITEMS_SUMMARY.json', 'favicon.ico'].forEach(f => {
    if (fs.existsSync(f)) referencedFiles.add(f);
});

console.log("Referenced files/dirs identified:", referencedFiles.size);
console.log("Dynamic paths noted:", dynamicPaths.size);

console.log("\n=== 2. BUILDING DIST FOLDER ===");
const distDir = 'dist';
if (fs.existsSync(distDir)) {
    fs.rmSync(distDir, { recursive: true, force: true });
}
fs.mkdirSync(distDir, { recursive: true });

const copiedFiles = new Set();

function copyRecursive(src, dest) {
    if (!fs.existsSync(src)) return;
    const stat = fs.statSync(src);
    if (stat.isDirectory()) {
        if (!fs.existsSync(dest)) fs.mkdirSync(dest, { recursive: true });
        fs.readdirSync(src).forEach(child => {
            copyRecursive(path.join(src, child), path.join(dest, child));
        });
    } else {
        // Exclude rules
        const rel = src.replace(/\\/g, '/');
        if (
            rel.startsWith('reports/') ||
            rel.startsWith('backup/') ||
            rel.startsWith('docs/') ||
            rel.startsWith('heroj/') ||
            rel.startsWith('.git') ||
            rel.startsWith('node_modules') ||
            rel.includes('dictionary.json') ||
            rel.includes('ITEMS_SUMMARY_ENRICHED.json') ||
            rel.endsWith('.md') ||
            rel.includes('dump') ||
            rel.endsWith('tailwind-src.css') ||
            /(parse_|translate_|fix_|update_).*\.js$/.test(path.basename(src))
        ) {
            return;
        }
        fs.mkdirSync(path.dirname(dest), { recursive: true });
        fs.copyFileSync(src, dest);
        copiedFiles.add(dest.replace(/\\/g, '/'));
    }
}

// Copy whitelist items or directories (js/, css/, img/, index.html, ITEMS_SUMMARY.json)
const whitelistRoots = ['index.html', 'ITEMS_SUMMARY.json', 'favicon.ico'];
// also add all directories containing referenced files
const dirsToCopy = new Set(['js', 'css', 'img', 'fonts']);

whitelistRoots.forEach(r => {
    if (fs.existsSync(r)) copyRecursive(r, path.join(distDir, r));
});

dirsToCopy.forEach(d => {
    if (fs.existsSync(d)) copyRecursive(d, path.join(distDir, d));
});

console.log(`Copied ${copiedFiles.size} files to ${distDir}/`);

console.log("\n=== 3. INTEGRITY CHECK ===");
let missingCount = 0;
referencedFiles.forEach(rf => {
    const distPath = path.join(distDir, rf).replace(/\\/g, '/');
    // skip external or non-file references
    if (rf.startsWith('http')) return;
    if (!fs.existsSync(distPath)) {
        console.log(`[MISSING IN DIST] ${rf}`);
        missingCount++;
    }
});

let totalSize = 0;
function calcSize(dir) {
    fs.readdirSync(dir).forEach(file => {
        const fp = path.join(dir, file);
        if (fs.statSync(fp).isDirectory()) {
            calcSize(fp);
        } else {
            totalSize += fs.statSync(fp).size;
        }
    });
}
calcSize(distDir);

console.log(`Total files in dist/: ${copiedFiles.size}`);
console.log(`Total size of dist/: ${(totalSize / 1024).toFixed(2)} KB`);
console.log(`Missing paths: ${missingCount} (Expected 0)`);

if (missingCount > 0) {
    process.exit(1);
}
console.log("=== BUILD SUCCESSFUL ===");
