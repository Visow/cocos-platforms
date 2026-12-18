'use strict';

const { existsSync, outputFileSync, readJSONSync } = require('fs-extra');
const { basename, join } = require('path');
const ejs = require('ejs');
const {
    rewriteSubpackageScriptDest,
    ensureTrailingSlash,
    buildGameJson,
    buildProjectConfig,
    collectSubpackages,
    copyAdapters,
    relativeUrl,
} = require('./helpers');

exports.throwError = true;

function engineRoot(options) {
    return options.engineInfo.typescript.path;
}

function packageOptions(options) {
    return (options.packages && options.packages['bytedance-mini-game']) || {};
}

function templatePath(builder, enginePath, fileName) {
    const custom = builder.buildTemplate && builder.buildTemplate.findFile(fileName);
    return custom || join(enginePath, 'templates/bytedance-mini-game', fileName);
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
        throw new Error('抖音小游戏存在远程包，必须填写 server');
    }
};

exports.onBeforeCompressSettings = async function onBeforeCompressSettings(options, result) {
    const orientation = packageOptions(options).orientation || 'portrait';
    result.settings.screen.orientation = orientation;
};

exports.onBeforeCopyBuildTemplate = async function onBeforeCopyBuildTemplate(options, result) {
    const dest = result.paths.dir;
    const enginePath = engineRoot(options);
    const pkg = packageOptions(options);

    copyAdapters({
        adapterDir: join(enginePath, 'bin/adapter/minigame/bytedance'),
        dest,
        debug: !!options.debug,
        excludes: options.md5CacheOptions.excludes,
        label: '抖音',
    });

    const importMapFile = relativeUrl(dest, result.paths.importMap);
    const applicationJs = relativeUrl(dest, result.paths.applicationJS);
    const polyfillsBundleFile = result.paths.polyfillsJs ? relativeUrl(dest, result.paths.polyfillsJs) : '';
    const systemJsBundleFile = relativeUrl(dest, result.paths.systemJs);
    const gameTemplate = templatePath(this, enginePath, 'game.ejs');
    const gameJs = await ejs.renderFile(gameTemplate, {
        isUsePhysX: !!(options.includeModules && options.includeModules.includes('physics-physx')),
        appid: pkg.physxAppid || '',
        polyfillsBundleFile,
        systemJsBundleFile,
        importMapFile,
        applicationJs: applicationJs.startsWith('.') ? applicationJs : `./${applicationJs}`,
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
