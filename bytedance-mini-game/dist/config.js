'use strict';

const config = {
    displayName: 'i18n:bytedance-mini-game.title',
    platformType: 'BYTEDANCE',
    assetBundleConfig: {
        platformType: 'miniGame',
        supportedCompressionTypes: ['none', 'merge_dep', 'merge_all_json', 'subpackage', 'zip'],
    },
    textureCompressConfig: {
        platformType: 'miniGame',
        support: {
            rgb: ['etc1_rgb', 'pvrtc_4bits_rgb', 'pvrtc_2bits_rgb', 'etc2_rgb', 'astc_4x4', 'astc_5x5', 'astc_6x6', 'astc_8x8', 'astc_10x5', 'astc_10x10', 'astc_12x12'],
            rgba: ['etc1_rgb_a', 'pvrtc_4bits_rgb_a', 'pvrtc_4bits_rgba', 'etc2_rgba', 'pvrtc_2bits_rgb_a', 'pvrtc_2bits_rgba', 'astc_4x4', 'astc_5x5', 'astc_6x6', 'astc_8x8', 'astc_10x5', 'astc_10x10', 'astc_12x12'],
        },
    },
    options: {
        appid: {
            label: 'i18n:bytedance-mini-game.options.appid',
            default: '',
            type: 'string',
        },
        orientation: {
            label: 'i18n:bytedance-mini-game.options.orientation',
            default: 'portrait',
            type: 'enum',
            items: ['portrait', 'landscape'],
        },
        physxAppid: {
            label: 'i18n:bytedance-mini-game.options.physxAppid',
            default: '',
            type: 'string',
        },
    },
};

module.exports = config;
module.exports.default = config;
