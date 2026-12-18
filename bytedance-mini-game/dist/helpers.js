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
    // Douyin keeps showStatusBar / openDataContext / networkTimeout from the engine template.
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
    projectConfig.projectname = options.projectname || '';
    // Only the shared setting field is overridden; Douyin has no compileType /
    // miniprogramRoot / packOptions (those belong to WeChat's devtools config).
    projectConfig.setting = Object.assign({}, projectConfig.setting, { urlCheck: false });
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
