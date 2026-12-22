import { cpSync, mkdirSync, rmSync } from 'node:fs';

rmSync('dist', { recursive: true, force: true });
mkdirSync('dist', { recursive: true });
for (const file of ['index.html', 'config.json', 'fonts.css', 'manus-routes.json', 'assets', 'fonts', 'styles', 'js']) {
  cpSync(file, `dist/${file}`, { recursive: true });
}
console.log('Static website built in dist/');
