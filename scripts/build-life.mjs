import { createRequire } from 'node:module';
import { realpathSync, readFileSync, writeFileSync } from 'node:fs';
const { buildSync } = createRequire(realpathSync('node_modules/wrangler/package.json'))('esbuild');
const { outputFiles } = buildSync({
  entryPoints: ['components/life/Offline.tsx'],
  bundle: true,
  write: false,
  minify: true,
  jsx: 'automatic',
  legalComments: 'inline',
  define: { 'process.env.NODE_ENV': '"production"' },
});
const script = outputFiles[0].text.replaceAll(/<\/script/gi, '<\\/script');
const css = readFileSync('components/life/life.css', 'utf8');
const licenses = ['react', 'react-dom']
  .map((pkg) => readFileSync('node_modules/' + pkg + '/LICENSE', 'utf8'))
  .join('\n');
writeFileSync(
  'public/khmer-life.html',
  `<!doctype html><html lang="km"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'"><title>Khmer One · Offline</title><style>body{background:#07132a;margin:0}*{box-sizing:border-box}${css}</style><div id="root"></div><script>${script}</script><!--${licenses}--></html>`,
);
