const { withDangerousMod } = require('@expo/config-plugins');
const fs = require('fs');
const path = require('path');

const withWhisperAndroid = (config) => {
  return withDangerousMod(config, [
    'android',
    async (config) => {
      const proguardFile = path.join(
        config.modRequest.platformProjectRoot,
        'app',
        'proguard-rules.pro'
      );
      const proguardRule = '\n# whisper.rn Proguard rules\n-keep class com.rnwhisper.** { *; }\n';

      try {
        if (fs.existsSync(proguardFile)) {
          const contents = fs.readFileSync(proguardFile, 'utf8');
          if (!contents.includes('com.rnwhisper')) {
            fs.writeFileSync(proguardFile, contents + proguardRule, 'utf8');
          }
        } else {
          const appDir = path.dirname(proguardFile);
          if (!fs.existsSync(appDir)) {
            fs.mkdirSync(appDir, { recursive: true });
          }
          fs.writeFileSync(proguardFile, proguardRule, 'utf8');
        }
      } catch (e) {
        console.warn('[withWhisperAndroid] Could not write proguard rule:', e.message);
      }

      return config;
    },
  ]);
};

module.exports = withWhisperAndroid;
