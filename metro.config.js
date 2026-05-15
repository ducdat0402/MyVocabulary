const { getDefaultConfig } = require('expo/metro-config');
const { withNativeWind } = require('nativewind/metro');

const config = getDefaultConfig(__dirname);

config.resolver.sourceExts.push('sql');

const withWind = withNativeWind(config, { input: './global.css' });

// expo-sqlite on web: bundle wa-sqlite.wasm (not in Metro default assetExts)
if (!withWind.resolver.assetExts.includes('wasm')) {
  withWind.resolver.assetExts.push('wasm');
}

// SharedArrayBuffer for wa-sqlite in browser (dev server + local web)
// Must forward (middleware, metroServer): NativeWind/css-interop needs metroServer.getBundler().
withWind.server = withWind.server ?? {};
const prevEnhance = withWind.server.enhanceMiddleware;
withWind.server.enhanceMiddleware = (middleware, metroServer) => {
  const inner =
    typeof prevEnhance === 'function' ? prevEnhance(middleware, metroServer) : middleware;
  return (req, res, next) => {
    res.setHeader('Cross-Origin-Embedder-Policy', 'credentialless');
    res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
    return inner(req, res, next);
  };
};

module.exports = withWind;
