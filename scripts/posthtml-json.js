module.exports = (options = {}) => tree => {
    const config = require('../src/config.json');
    
    return new Promise((resolve) => {
        tree.match({ tag: false, content: true }, node => {
            let content = node.content;
            if (typeof content === 'string') {
                // Replace {{ variables }} in JSON content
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