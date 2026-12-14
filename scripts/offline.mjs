import { readFileSync as read, writeFileSync as write, mkdirSync } from 'node:fs'
const html = read('dist/index.html', 'utf8')
const load = (path) => read('dist/' + path, 'utf8')
const js = load(html.match(/src="(.+?\.js)"/)[1])
const result = html
  .replace('</head>', () => '<!-' + '-\n' + load('THIRD_PARTY_NOTICES.txt') + '\n--></head>')
  .replace(/<script .*?<\/script>/, '')
  .replace(
    /<link rel="stylesheet"[^>]*href="(.+?\.css)"[^>]*>/,
    (_, path) => '<style>' + load(path) + '</style>',
  )
  .replace(
    '</body>',
    () => '<script type="module">' + js.replace(/<\/script/gi, '<\\/script') + '</script></body>',
  )
if (/<script[^>]+src=|<link rel="stylesheet"/.test(result)) throw Error('仍有外部资源')
mkdirSync('offline', { recursive: true })
write('offline/计组·连线专项训练.html', result)
