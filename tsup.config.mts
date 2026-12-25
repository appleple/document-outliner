import { readFileSync } from 'node:fs';
import { defineConfig, type Options } from 'tsup';

const pkg = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8'));

const banner = `/*!
 * document-outliner v${pkg.version}
 * (c) appleple
 * Released under the MIT License.
 */`;

// <script> タグ用のビルド。ファイル名は従来の CDN の URL と同じにする
const bundle: Options = {
  outDir: 'bundle',
  format: ['iife'],
  target: 'es2017',
  clean: false,
  minify: true,
  sourcemap: false,
  dts: false,
  banner: { js: banner },
  outExtension: () => ({ js: '.js' }),
};

export default defineConfig([
  // npm パッケージ用 (cjs/esm)。型定義は `npm run build:types` で lib/types/ に別途生成する
  {
    entry: { index: 'src/index.ts' },
    outDir: 'lib',
    format: ['cjs', 'esm'],
    target: 'es2017',
    clean: true,
    sourcemap: false,
    dts: false,
    // esbuild の cjs 出力は `export default` を `.default` に格納したままにするため、
    // require('document-outliner') がクラスをそのまま返すようアンラップする
    footer: (ctx) => (ctx.format === 'cjs' ? { js: 'module.exports = module.exports.default;' } : undefined),
  },
  {
    ...bundle,
    entry: { 'document-outliner': 'src/index.ts' },
    globalName: 'DocumentOutliner',
    footer: { js: 'DocumentOutliner = DocumentOutliner.default;' },
  },
  // jQuery プラグイン。読み込まれた時点で jQuery に documentOutliner を登録するだけなので、グローバル変数は公開しない
  {
    ...bundle,
    entry: { 'jquery-document-outliner': 'src/adaptor/jquery.ts' },
  },
]);
