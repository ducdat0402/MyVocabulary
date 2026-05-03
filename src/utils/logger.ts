type Level = 'debug' | 'info' | 'warn' | 'error';

const isDev = __DEV__;

function log(level: Level, scope: string, ...args: unknown[]) {
  if (!isDev && level === 'debug') return;
  const tag = `[MV/${scope}]`;
  switch (level) {
    case 'debug':
      console.log(tag, ...args);
      return;
    case 'info':
      console.info(tag, ...args);
      return;
    case 'warn':
      console.warn(tag, ...args);
      return;
    case 'error':
      console.error(tag, ...args);
  }
}

export function createLogger(scope: string) {
  return {
    debug: (...a: unknown[]) => log('debug', scope, ...a),
    info: (...a: unknown[]) => log('info', scope, ...a),
    warn: (...a: unknown[]) => log('warn', scope, ...a),
    error: (...a: unknown[]) => log('error', scope, ...a),
  };
}
