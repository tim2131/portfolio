import { createHash } from 'node:crypto'
import { createReadStream, existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { extname, join } from 'node:path'
import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'

const ROOT = import.meta.dirname
// 圖片、PDF 放在網站根目錄，不經過編譯
const STATIC = [
  'art',
  'brand',
  'cases',
  'certs',
  'proposals',
  'screens',
  'design-system',
  'favicon',
  'apple-touch-icon',
]
const MIME = { '.svg': 'image/svg+xml', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.pdf': 'application/pdf' }

/** 開發時直接從根目錄讀圖片 */
const staticFiles = {
  name: 'static-files',
  configureServer(server) {
    server.middlewares.use((req, res, next) => {
      const path = decodeURIComponent(req.url.split('?')[0])
      const file = join(ROOT, path)
      if (!STATIC.some((name) => path.startsWith('/' + name)) || !existsSync(file)) return next()
      res.setHeader('content-type', MIME[extname(file)] ?? 'application/octet-stream')
      createReadStream(file).pipe(res)
    })
  },
}

/**
 * 檔名固定，用 ?v=內容雜湊 更新。
 * GitHub Pages 的 index.html 會被瀏覽器記住十分鐘；檔名如果每次都換，剛更新完那段時間會找不到檔案、整頁空白。
 */
const versioned = {
  name: 'versioned',
  apply: 'build',
  closeBundle() {
    // 由被引用的往外標：前面的雜湊定了，後面的內容才不會再變
    const files = ['shared.js', 'hall3d.css', 'app.css', 'hall3d.js', 'app.js'].map((name) => join('assets', name))
    const read = (file) => readFileSync(join(ROOT, file), 'utf8')
    for (const file of files) {
      const name = file.split('/').pop()
      const version = createHash('sha256').update(read(file)).digest('hex').slice(0, 8)
      const link = new RegExp(`/${name.replace('.', '\\.')}(?=["'\`])`, 'g')
      for (const other of [...files, 'index.html'])
        if (other !== file) writeFileSync(join(ROOT, other), read(other).replace(link, `/${name}?v=${version}`))
    }
    // 展示廳的程式比較大，跟著首頁一起先抓
    const html = read('index.html')
    const hall = read('assets/app.js').match(/hall3d\.js\?v=\w+/)[0]
    const hint = `  <link rel="modulepreload" crossorigin href="./assets/${hall}">\n`
    writeFileSync(join(ROOT, 'index.html'), html.replace('</head>', hint + '</head>'))
  },
}

/** 編譯結果直接放在根目錄（GitHub Pages 讀這裡），先清掉上一次的 */
const cleanOutput = {
  name: 'clean-output',
  apply: 'build',
  buildStart: () => rmSync(join(ROOT, 'assets'), { recursive: true, force: true }),
}

export default defineConfig({
  root: 'web',
  base: './',
  publicDir: false,
  plugins: [vue({ template: { transformAssetUrls: false } }), staticFiles, cleanOutput, versioned],
  build: {
    outDir: ROOT,
    emptyOutDir: false,
    target: 'es2022',
    chunkSizeWarningLimit: 700,
    rolldownOptions: {
      output: {
        entryFileNames: 'assets/app.js',
        chunkFileNames: 'assets/[name].js',
        assetFileNames: ({ names }) => (names[0] === 'hall3d.css' ? 'assets/hall3d.css' : 'assets/app.css'),
        // jump.js 首頁和展示廳都要用，自己一個檔，才不會為了它先等整包 3D
        codeSplitting: {
          includeDependenciesRecursively: false,
          groups: [
            { name: 'shared', test: /web\/lib\/jump/ },
            { name: 'hall3d', test: /web\/hall3d|node_modules\/three/ },
          ],
        },
      },
    },
  },
})
