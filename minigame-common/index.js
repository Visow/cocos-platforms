'use strict';

// Shared helpers for the mini-game platform plugins. Deliberately has no
// package.json: the CLI scans packages/platforms and would try to register it.
// Uses only Node built-ins so it also loads from the source repo during tests.

const { copyFileSync, existsSync } = require('fs');
const { join, relative } = require('path');

function adapterSourceName(baseName, debug) {
    return debug ? `${baseName}.js` : `${baseName}.min.js`;
}

function rewriteSubpackageScriptDest(scriptDest, entryName = 'game.js') {
    return String(scriptDest).replace(/index\.js$/i, entryName);
}

function ensureTrailingSlash(server) {
    if (!server) {
        return '';
    }
    return server.endsWith('/') ? server : `${server}/`;
}

function collectSubpackages(bundles) {
    return (bundles || [])
        .filter((bundle) => bundle.output && bundle.compressionType === 'subpackage')
        .map((bundle) => ({
            name: bundle.name,
            root: `subpackages/${bundle.name}/`,
        }));
}

function relativeUrl(from, to) {
    return relative(from, to).replace(/\\/g, '/');
}

function copyAdapters({ adapterDir, dest, debug, excludes, label = '' }) {
    for (const baseName of ['web-adapter', 'engine-adapter']) {
        const source = join(adapterDir, adapterSourceName(baseName, debug));
        if (!existsSync(source)) {
            throw new Error(`缺少${label ? `${label}适配文件` : '适配文件'}: ${source}`);
        }
        copyFileSync(source, join(dest, `${baseName}.js`));
        excludes.push(`${baseName}.js`);
    }
}

module.exports = {
    adapterSourceName,
    rewriteSubpackageScriptDest,
    ensureTrailingSlash,
    collectSubpackages,
    relativeUrl,
    copyAdapters,
};
