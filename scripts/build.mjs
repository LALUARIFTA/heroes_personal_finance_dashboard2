import { copyFileSync, cpSync, mkdirSync, rmSync } from 'node:fs';

rmSync('dist', { recursive: true, force: true });
mkdirSync('dist/vendor', { recursive: true });

copyFileSync('src/index.html', 'dist/index.html');
cpSync('src/scripts', 'dist/scripts', { recursive: true });
cpSync('src/assets', 'dist/assets', { recursive: true });

copyFileSync('node_modules/chart.js/dist/chart.umd.js', 'dist/vendor/chart.js');
copyFileSync('node_modules/chart.js/LICENSE.md', 'dist/vendor/chart-license.md');
copyFileSync('node_modules/lucide/dist/umd/lucide.min.js', 'dist/vendor/lucide.js');
copyFileSync('node_modules/lucide/LICENSE', 'dist/vendor/lucide-license.txt');
