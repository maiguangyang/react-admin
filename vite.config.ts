import react from '@vitejs/plugin-react';
import { resolve } from 'path';
import { defineConfig } from 'vite';

// https://vite.dev/config/
export default defineConfig({
  resolve: {
    alias: {
      '~@': resolve('src'),
      '@packages': resolve('packages')
    },
  },
  css: {
    modules: {
      scopeBehaviour: 'local',
      localsConvention: 'camelCaseOnly'
    },
    preprocessorOptions: {
      less: {
        charset: false,
        javascriptEnabled: true,
        additionalData: '@import "./src/assets/stylus/style.less";',
      },
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          graphql: ['graphql'],
          react: ['react', 'react-dom'],
          reactRouter: ['react-router-dom'],
          reactHooks: ['hox'],
          lodash: ['lodash'],
        }
      }
    },
  },
  plugins: [
    react(),
  ],
})
