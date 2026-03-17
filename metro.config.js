const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');

const config = getDefaultConfig(__dirname);

// Fix web bundling: babel-plugin-react-native-web rewrites imports to
// "react-native-web/dist/exports/TextInput" etc. Metro must resolve these
// to the actual file (exports/Name/index.js).
const rnwExportMatch = /^react-native-web\/dist\/exports\/(.+)$/;
config.resolver.resolveRequest = (context, moduleName, platform) => {
  const m = moduleName.match(rnwExportMatch);
  if (m) {
    const exportName = m[1];
    const rnwDir = path.join(
      context.projectRoot,
      'node_modules',
      'react-native-web',
      'dist',
      'exports',
      exportName
    );
    const indexFile = path.join(rnwDir, 'index.js');
    try {
      const fs = require('fs');
      if (fs.existsSync(indexFile)) {
        return { type: 'sourceFile', filePath: indexFile };
      }
    } catch (_) {}
  }
  return undefined; // fall back to default resolver
};

module.exports = config;
