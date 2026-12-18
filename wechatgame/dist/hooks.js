'use strict';

const { copyFileSync, existsSync, outputFileSync, readJSONSync } = require('fs-extra');
const { basename, join, relative } = require('path');
const ejs = require('ejs');
const {
    adapterSourceName,
    rewriteSubpackageScriptDest,
    ensureTrailingSlash,
    buildGameJson,
    buildProjectConfig,
    collectSubpackages,
} = require('./helpers');

exports.throwError = true;

function relativeUrl(from, to) {
    return relative(from, to).replace(/\\/g, '/');
}

function engineRoot(options) {
    return options.engineInfo.typescript.path;
}

function packageOptions(options) {
    return (options.packages && options.packages.wechatgame) || {};
}

function templatePath(builder, enginePath, fileName) {
    const custom = builder.buildTemplate && builder.buildTemplate.findFile(fileName);
    return custom || join(enginePath, 'templates/wechatgame', fileName);
}

exports.onAfterInit = async function onAfterInit(options) {
    options.buildEngineParam.split = false;
    options.moveRemoteBundleScript = true;
    options.buildScriptParam.importMapFormat = 'commonjs';
    options.server = ensureTrailingSlash(options.server);
};

exports.onAfterBundleInit = function onAfterBundleInit(options, bundles) {
    options.buildScriptParam.system = { preset: 'commonjs-like' };
    bundles = bundles || this.bundles || [];
    let hasRemote = false;
    for (const bundle of bundles) {
        if (bundle.compressionType === 'subpackage') {
            bundle.scriptDest = rewriteSubpackageScriptDest(bundle.scriptDest);
        }
        if (bundle.isRemote) {
            hasRemote = true;
        }
    }
    if (hasRemote && !options.server) {
        throw new Error('微信小游戏存在远程包，必须填写 server');
    }
};

exports.onBeforeCompressSettings = async function onBeforeCompressSettings(options, result) {
    const orientation = packageOptions(options).orientation || 'portrait';
    result.settings.screen.orientation = orientation;
};

exports.onBeforeCopyBuildTemplate = async function onBeforeCopyBuildTemplate(options, result) {
    const dest = result.paths.dir;
    const enginePath = engineRoot(options);
    const adapterDir = join(enginePath, 'bin/adapter/minigame/wechat');
    const debug = !!options.debug;

    for (const baseName of ['web-adapter', 'engine-adapter']) {
        const source = join(adapterDir, adapterSourceName(baseName, debug));
        if (!existsSync(source)) {
            throw new Error(`缺少微信适配文件: ${source}`);
        }
        copyFileSync(source, join(dest, `${baseName}.js`));
        options.md5CacheOptions.excludes.push(`${baseName}.js`);
    }

    const firstScreenTemplate = templatePath(this, enginePath, 'first-screen.ejs');
    const firstScreen = await ejs.renderFile(firstScreenTemplate, {
        displayRatio: 1,
        bgColor: '0.015686, 0.035294, 0.039216, 1',
        useCustomBg: true,
        useLogo: true,
        useDefaultLogo: true,
        logoName: 'logo.png',
        bgName: 'background.png',
        fitWidth: false,
        fitHeight: true,
    });
    outputFileSync(join(dest, 'first-screen.js'), firstScreen, 'utf8');
    options.md5CacheOptions.excludes.push('first-screen.js');

    for (const imageName of ['logo.png', 'slogan.png', 'background.png']) {
        const customImage = this.buildTemplate && this.buildTemplate.findFile(imageName);
        const source = customImage || join(enginePath, 'templates/wechatgame', imageName);
        copyFileSync(source, join(dest, imageName));
        options.md5CacheOptions.excludes.push(imageName);
    }

    const importMapFile = relativeUrl(dest, result.paths.importMap);
    const applicationJs = relativeUrl(dest, result.paths.applicationJS);
    const polyfillsBundleFile = result.paths.polyfillsJs ? relativeUrl(dest, result.paths.polyfillsJs) : '';
    const systemJsBundleFile = relativeUrl(dest, result.paths.systemJs);
    const gameTemplate = templatePath(this, enginePath, 'game.ejs');
    const gameJs = await ejs.renderFile(gameTemplate, {
        cocosTemplate: templatePath(this, enginePath, 'cocos-script.ejs'),
        importMapFile,
        applicationJs: applicationJs.startsWith('.') ? applicationJs : `./${applicationJs}`,
        polyfillsBundleFile,
        systemJsBundleFile,
        alpha: 'false',
        antialias: 'true',
        useWebgl2: options.includeModules && options.includeModules.includes('gfx-webgl2') ? 'true' : 'false',
    });
    outputFileSync(join(dest, 'game.js'), gameJs, 'utf8');
    options.md5CacheOptions.replaceOnly.push('game.js');
};

exports.onAfterCopyBuildTemplate = async function onAfterCopyBuildTemplate(options, result) {
    const dest = result.paths.dir;
    const enginePath = engineRoot(options);
    const gameJsonPath = join(dest, 'game.json');
    const projectConfigPath = join(dest, 'project.config.json');
    const gameJsonTemplate = existsSync(gameJsonPath)
        ? readJSONSync(gameJsonPath)
        : readJSONSync(templatePath(this, enginePath, 'game.json'));
    const projectTemplate = existsSync(projectConfigPath)
        ? readJSONSync(projectConfigPath)
        : readJSONSync(templatePath(this, enginePath, 'project.config.json'));
    const pkg = packageOptions(options);

    outputFileSync(gameJsonPath, `${JSON.stringify(buildGameJson(gameJsonTemplate, {
        orientation: pkg.orientation || 'portrait',
        subpackages: collectSubpackages(this.bundleManager.bundles),
    }), null, 4)}\n`);

    outputFileSync(projectConfigPath, `${JSON.stringify(buildProjectConfig(projectTemplate, {
        appid: pkg.appid || '',
        projectname: options.name || basename(options.project || dest),
    }), null, 4)}\n`);
};
