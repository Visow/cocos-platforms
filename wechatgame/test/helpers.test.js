'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const {
    adapterSourceName,
    rewriteSubpackageScriptDest,
    ensureTrailingSlash,
    buildGameJson,
    buildProjectConfig,
    collectSubpackages,
} = require('../dist/helpers');

test('debug builds copy the unminified WeChat adapter', () => {
    assert.equal(adapterSourceName('web-adapter', true), 'web-adapter.js');
    assert.equal(adapterSourceName('engine-adapter', false), 'engine-adapter.min.js');
});

test('WeChat subpackage entry is game.js', () => {
    assert.equal(
        rewriteSubpackageScriptDest('G:/out/subpackages/foo/index.js'),
        'G:/out/subpackages/foo/game.js',
    );
});

test('remote server url always ends with a slash', () => {
    assert.equal(ensureTrailingSlash('http://127.0.0.1:7466'), 'http://127.0.0.1:7466/');
    assert.equal(ensureTrailingSlash(''), '');
});

test('game.json keeps template fields and writes orientation plus subpackages', () => {
    const gameJson = buildGameJson({
        deviceOrientation: 'portrait',
        openDataContext: '',
        networkTimeout: { request: 5000 },
    }, {
        orientation: 'landscape',
        subpackages: [{ name: 'resources', root: 'subpackages/resources/' }],
    });
    assert.equal(gameJson.deviceOrientation, 'landscape');
    assert.deepEqual(gameJson.subpackages, [{ name: 'resources', root: 'subpackages/resources/' }]);
    assert.equal(gameJson.openDataContext, undefined);
    assert.deepEqual(gameJson.networkTimeout, { request: 5000 });
});

test('project.config.json writes appid and ignores the remote folder', () => {
    const projectConfig = buildProjectConfig({
        appid: '',
        projectname: '',
        setting: { urlCheck: true },
        compileType: 'miniprogram',
        miniprogramRoot: '',
    }, {
        appid: 'wxcf603557399c3da7',
        projectname: 'test-cases',
    });
    assert.equal(projectConfig.appid, 'wxcf603557399c3da7');
    assert.equal(projectConfig.projectname, 'test-cases');
    assert.equal(projectConfig.compileType, 'game');
    assert.equal(projectConfig.miniprogramRoot, './');
    assert.equal(projectConfig.setting.urlCheck, false);
    assert.deepEqual(projectConfig.packOptions.ignore, [{ type: 'folder', value: 'remote' }]);
});

test('project.config.json keeps an empty appid when none is provided', () => {
    const projectConfig = buildProjectConfig({
        appid: '',
        projectname: '',
        setting: { urlCheck: true },
        compileType: 'game',
    }, {
        projectname: 'test-cases',
    });
    assert.equal(projectConfig.appid, '');
});

test('only output subpackage bundles become WeChat subpackages', () => {
    const subpackages = collectSubpackages([
        { name: 'main', output: true, compressionType: 'merge_dep' },
        { name: 'ui', output: true, compressionType: 'subpackage' },
        { name: 'skip', output: false, compressionType: 'subpackage' },
    ]);
    assert.deepEqual(subpackages, [{ name: 'ui', root: 'subpackages/ui/' }]);
});
