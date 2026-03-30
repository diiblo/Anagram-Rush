const path = require('path');
const HtmlWebpackPlugin = require('html-webpack-plugin');

module.exports = (env, argv) => {
  const isDev = argv.mode === 'development';

  return {
    entry: './client/react-ui/index.jsx',

    output: {
      path: path.resolve(__dirname, 'dist'),
      filename: isDev ? 'bundle.js' : 'bundle.[contenthash].js',
      clean: true,
      publicPath: '/'
    },

    resolve: {
      extensions: ['.js', '.jsx'],
      alias: {
        // Permet d'importer depuis '@shared/gameUtils' partout dans le client
        '@shared': path.resolve(__dirname, 'client/shared')
      }
    },

    module: {
      rules: [
        // Transpilation JSX et ES modules via Babel
        {
          test: /\.(js|jsx)$/,
          exclude: /node_modules/,
          use: 'babel-loader'
        },
        // Import de fichiers CSS
        {
          test: /\.css$/,
          use: ['style-loader', 'css-loader']
        }
      ]
    },

    plugins: [
      new HtmlWebpackPlugin({
        template: './client/index.html',
        title: 'Anagram Rush'
      })
    ],

    devServer: {
      port: 8080,
      hot: true,
      historyApiFallback: true, // SPA fallback
      proxy: [
        {
          // Proxifier les connexions Socket.IO vers le serveur Express
          context: ['/socket.io'],
          target: 'http://localhost:3001',
          ws: true // WebSocket support
        }
      ]
    },

    devtool: isDev ? 'eval-source-map' : false
  };
};
