const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Support loading binary AI model files (.bin for Whisper, .onnx for Deepfake CNN)
config.resolver.assetExts.push('bin', 'onnx', 'data');

// Polyfill Node standard library modules (required by whisper.rn / safe-buffer)
config.resolver.extraNodeModules = {
  ...config.resolver.extraNodeModules,
  buffer: require.resolve('buffer'),
};

module.exports = config;
