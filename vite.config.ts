import react from '@vitejs/plugin-react';
import {defineConfig, loadEnv} from 'vite';

export default defineConfig(({mode}) => {
  const env = loadEnv(mode, process.cwd(), ['API_PROXY_TARGET', 'BACKEND_PORT']);
  // Compose uses the backend service; local Vite uses the published host port.
  const apiTarget =
    env.API_PROXY_TARGET?.trim() || `http://127.0.0.1:${env.BACKEND_PORT?.trim() || '8080'}`;

  return {
    plugins: [
      react({
        babel: {
          plugins: ['babel-plugin-react-compiler'],
        },
      }),
    ],
    css: {
      modules: {
        localsConvention: 'camelCase',
      },
    },
    server: {
      proxy: {'^/api(?:/|\\?|$)': {target: apiTarget, changeOrigin: false}},
    },
    build: {
      outDir: 'build',
    },
  };
});
