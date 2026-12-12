// Centralized client-side environment configuration
// Syllabus Topic: Environment variables and production config
// Note: Only variables prefixed with VITE_ are exposed to the client bundle.
// Secret keys (like GEMINI_API_KEY) remain strictly on the server.

const metaEnv = import.meta.env || {};

export const env = Object.freeze({
  appName: metaEnv.VITE_APP_NAME || 'Welfora',
  appVersion: metaEnv.VITE_APP_VERSION || '1.0.0',
  apiBaseUrl: (metaEnv.VITE_API_BASE_URL || '').replace(/\/+$/, ''),
  helplineTollFree: metaEnv.VITE_HELPLINE_TOLL_FREE || '1800-11-4000',
  helplineShort: metaEnv.VITE_HELPLINE_SHORT || '14447',
  enableDemoControls: metaEnv.VITE_ENABLE_DEMO_CONTROLS !== 'false',
  mode: metaEnv.MODE || 'development',
  isProd: Boolean(metaEnv.PROD),
  isDev: metaEnv.DEV !== false,
});

export function getApiUrl(endpointPath) {
  const normalized = endpointPath.startsWith('/') ? endpointPath : `/${endpointPath}`;
  return env.apiBaseUrl ? `${env.apiBaseUrl}${normalized}` : normalized;
}
