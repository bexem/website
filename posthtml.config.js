const path = require('path');
const posthtmlExtend = require('posthtml-extend');
const posthtmlInclude = require('posthtml-include');
const config = require('./src/config.json');

// PostHTML stores text nodes as plain strings, so the matcher has to be a
// RegExp: compare() rejects any object expression against a string node.
// Attribute values are not nodes, so they need the walk pass below.
const interpolate = str =>
    str.replace(/\{\{\s*([^}]+?)\s*\}\}/g, (match, key) => {
        const value = key.split('.').reduce((obj, part) => obj?.[part], config);
        return value === undefined ? match : value;
    });

const posthtmlJson = () => tree => {
    tree.match(/\{\{([^}]+)\}\}/, content => interpolate(content));

    tree.walk(node => {
        if (node && typeof node === 'object' && node.attrs) {
            for (const name of Object.keys(node.attrs)) {
                const value = node.attrs[name];
                if (typeof value === 'string' && value.includes('{{')) {
                    node.attrs[name] = interpolate(value);
                }
            }
        }
        return node;
    });

    return tree;
};

module.exports = {
    plugins: [
        posthtmlExtend({
            root: path.resolve(__dirname, 'src'),
            encoding: 'utf8'
        }),
        posthtmlInclude({
            root: path.resolve(__dirname, 'src')
        }),
        posthtmlJson()
    ],
    options: {
        data: config
    }
};