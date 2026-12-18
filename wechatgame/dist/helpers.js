'use strict';

const common = require('../../minigame-common');

const {
    adapterSourceName,
    rewriteSubpackageScriptDest,
    ensureTrailingSlash,
    collectSubpackages,
    relativeUrl,
    copyAdapters,
} = common;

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

module.exports = {
    adapterSourceName,
    rewriteSubpackageScriptDest,
    ensureTrailingSlash,
    collectSubpackages,
    relativeUrl,
    copyAdapters,
    buildGameJson,
    buildProjectConfig,
};
