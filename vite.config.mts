import { defineConfig } from 'vite';

// 本番ビルド (lib/bundle) は tsup.config.mts が担当する。
// vite はここでは examples/ を確認するための開発用サーバー専用として使う
export default defineConfig({
  root: './',
  server: {
    open: '/examples/index.html',
  },
});
