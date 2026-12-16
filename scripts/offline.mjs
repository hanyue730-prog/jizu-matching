import { readdirSync, readFileSync as read, writeFileSync as write, mkdirSync } from 'node:fs';
const html = read('dist/index.html', 'utf8');
const load = (path) => read('dist/' + path, 'utf8');
const js = load(html.match(/src="(.+?\.js)"/)[1]);
const media = Object.fromEntries(
  readdirSync('dist/figures').map((name) => {
    const subtype = name.endsWith('.svg') ? 'svg+xml' : name.split('.').pop();
    return [
      name,
      'data:image/' + subtype + ';base64,' + read('dist/figures/' + name).toString('base64'),
    ];
  }),
);
const result = html
  .replace('</head>', () => '<!-' + '-\n' + load('THIRD_PARTY_NOTICES.txt') + '\n--></head>')
  .replace(/<script .*?<\/script>/, '')
  .replace(
    /<link rel="stylesheet"[^>]*href="(.+?\.css)"[^>]*>/,
    (_, path) => '<style>' + load(path) + '</style>',
  )
  .replace(
    '</body>',
    () =>
      '<script type="module">window.__localFigures=' +
      JSON.stringify(media) +
      ';\n' +
      js.replace(/<\/script/gi, '<\\/script') +
      '</script></body>',
  );
if (/<script[^>]+src=|<link rel="stylesheet"/.test(result)) throw Error('仍有外部资源');
mkdirSync('offline', { recursive: true });
write('offline/计组·期末复习工作站.html', result);
