const path = require('path');
const posthtmlExtend = require('posthtml-extend');
const posthtmlInclude = require('posthtml-include');
const config = require('./src/config.json');

// First, create the JSON processor plugin
const posthtmlJson = (options = {}) => tree => {
    return new Promise((resolve) => {
        tree.match({ tag: false, content: true }, node => {
            let content = node.content;
            if (typeof content === 'string') {
                content = content.replace(/\{\{\s*([^}]+)\s*\}\}/g, (match, path) => {
                    return path.split('.').reduce((obj, key) => obj?.[key], config);
                });
                node.content = content;
            }
            return node;
        });
        resolve(tree);
    });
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