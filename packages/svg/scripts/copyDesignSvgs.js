const fs = require('node:fs');
const path = require('node:path');

const workspace = path.resolve(__dirname, '../../..');
const designDir = path.join(workspace, 'design');
const outputDir = path.resolve(__dirname, '..');

const excludedDirs = new Set(['old', 'Internal', 'WIP']);

function shouldExclude(relativePath) {
    const parts = relativePath.split(path.sep);
    if (parts.length > 0 && excludedDirs.has(parts[0])) return true;

    if (parts.length > 1 && parts[0] === 'Products') {
        if (parts.length === 2) return false;
        return true;
    }

    return false;
}

function copySvgs(directory, relativeDir = '') {
    for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
        const relativePath = path.join(relativeDir, entry.name);
        if (shouldExclude(relativePath)) continue;

        const sourcePath = path.join(directory, entry.name);
        if (entry.isDirectory()) {
            copySvgs(sourcePath, relativePath);
        } else if (entry.isFile() && entry.name.endsWith('.svg')) {
            fs.copyFileSync(sourcePath, path.join(outputDir, entry.name));
        }
    }
}

copySvgs(designDir);
