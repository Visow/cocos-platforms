'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const {
    adapterSourceName,
    rewriteSubpackageScriptDest,
    ensureTrailingSlash,
    collectSubpackages,
    buildGameJson,
    buildProjectConfig,
} = require('../dist/helpers');

const gameJsonTemplate = {
    deviceOrientation: 'portrait',
    showStatusBar: false,
    openDataContext: '',
    networkTimeout: { request: 5000, downloadFile: 500000 },
};

const projectConfigTemplate = {
    setting: { urlCheck: true, es6: false, postcss: true, minified: true, newFeature: true },
    appid: 'testappId',
    projectname: '',
};

test('game.json keeps Douyin template fields and writes orientation', () => {
    const json = buildGameJson(gameJsonTemplate, { orientation: 'landscape' });
    assert.equal(json.deviceOrientation, 'landscape');
    assert.equal(json.showStatusBar, false);
    assert.equal(json.openDataContext, '');
    assert.deepEqual(json.networkTimeout, { request: 5000, downloadFile: 500000 });
    assert.equal(json.subpackages, undefined);
});

test('game.json includes subpackages only when bundles are subpackages', () => {
    const json = buildGameJson(gameJsonTemplate, {
        orientation: 'portrait',
        subpackages: [{ name: 'ui', root: 'subpackages/ui/' }],
    });
    assert.deepEqual(json.subpackages, [{ name: 'ui', root: 'subpackages/ui/' }]);
});

test('project.config.json writes appid without WeChat-only fields', () => {
    const config = buildProjectConfig(projectConfigTemplate, {
        appid: 'tt-test-appid',
        projectname: 'test-cases',
    });
    assert.equal(config.appid, 'tt-test-appid');
    assert.equal(config.projectname, 'test-cases');
    assert.equal(config.setting.urlCheck, false);
    assert.equal(config.setting.es6, false);
    assert.equal(config.compileType, undefined);
    assert.equal(config.miniprogramRoot, undefined);
    assert.equal(config.packOptions, undefined);
});

test('shared mini-game helpers are available to the Douyin plugin', () => {
    assert.equal(adapterSourceName('web-adapter', false), 'web-adapter.min.js');
    assert.equal(
        rewriteSubpackageScriptDest('G:/out/subpackages/foo/index.js'),
        'G:/out/subpackages/foo/game.js',
    );
    assert.equal(ensureTrailingSlash('http://127.0.0.1:7466'), 'http://127.0.0.1:7466/');
    assert.deepEqual(
        collectSubpackages([
            { name: 'main', output: true, compressionType: 'merge_dep' },
            { name: 'ui', output: true, compressionType: 'subpackage' },
            { name: 'skip', output: false, compressionType: 'subpackage' },
        ]),
        [{ name: 'ui', root: 'subpackages/ui/' }],
    );
});
