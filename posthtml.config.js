const path = require('path');

module.exports = {
  plugins: [
    require('posthtml-extend')({
      root: path.resolve(__dirname, 'src'),
      encoding: 'utf8'
    }),
    require('posthtml-include')({
      root: path.resolve(__dirname, 'src')
    }),
    require('posthtml-include')({
      root: path.resolve(__dirname, 'src')
    })
  ]
};
