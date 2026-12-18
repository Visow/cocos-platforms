'use strict';

function adapterSourceName(baseName, debug) {
    return debug ? `${baseName}.js` : `${baseName}.min.js`;
}

function rewriteSubpackageScriptDest(scriptDest) {
    return String(scriptDest).replace(/index\.js$/i, 'game.js');
}

function ensureTrailingSlash(server) {
    if (!server) {
        return '';
    }
    return server.endsWith('/') ? server : `${server}/`;
}

function buildGameJson(template, options) {
    const gameJson = Object.assign({}, template);
    gameJson.deviceOrientation = options.orientation || template.deviceOrientation || 'portrait';
    if (!gameJson.openDataContext) {
        delete gameJson.openDataContext;
    }
    if (options.subpackages && options.subpackages.length) {
        gameJson.subpackages = options.subpackages;
    } else {
        delete gameJson.subpackages;
    }
    return gameJson;
}

function buildProjectConfig(template, options) {
    const projectConfig = JSON.parse(JSON.stringify(template));
    projectConfig.appid = options.appid || '';
    projectConfig.compileType = 'game';
    projectConfig.miniprogramRoot = projectConfig.miniprogramRoot || './';
    projectConfig.projectname = options.projectname || '';
    projectConfig.setting = Object.assign({}, projectConfig.setting, { urlCheck: false });
    projectConfig.packOptions = Object.assign({}, projectConfig.packOptions, {
        ignore: [{ type: 'folder', value: 'remote' }],
    });
    return projectConfig;
}

function collectSubpackages(bundles) {
    return (bundles || [])
        .filter((bundle) => bundle.output && bundle.compressionType === 'subpackage')
        .map((bundle) => ({
            name: bundle.name,
            root: `subpackages/${bundle.name}/`,
        }));
}

module.exports = {
    adapterSourceName,
    rewriteSubpackageScriptDest,
    ensureTrailingSlash,
    buildGameJson,
    buildProjectConfig,
    collectSubpackages,
};
