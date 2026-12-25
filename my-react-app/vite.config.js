import path from 'node:path'
import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import { existsSync, readFileSync } from 'node:fs'
import { defineConfig, loadEnv } from 'vite'
import { assertOnlyListedNames, assertSafeConfig, CLIENT_ENV_PREFIXES, committedSupabaseUrl, resolveSupabaseEnv } from './scripts/supabase-env.js'

// ES modules have no __dirname, so build it from this file's URL.
const __dirname = path.dirname(fileURLToPath(import.meta.url))

/**
 * Serves the standalone HTML Learning Quiz (quiz/index.html) at /quiz/ in `vite` (dev) and
 * `vite preview`. It runs before Vite's own middleware, so these addresses never reach the
 * SPA fallback, which would load the React hub (whose catch-all route redirects to /).
 *   /quiz        → 302 redirect to /quiz/
 *   /quiz/       → quiz/index.html
 * On Netlify the built dist/quiz/index.html is a real file, which wins over the /* redirect.
 */
function quizPagePlugin() {
  const serveQuiz = (req, res, next) => {
    const [pathname, query] = (req.url ?? '').split('?')
    const search = query ? `?${query}` : ''
    if (pathname === '/quiz') {
      res.statusCode = 302
      res.setHeader('Location', `/quiz/${search}`)
      res.end()
      return
    }
    if (pathname === '/quiz/') req.url = `/quiz/index.html${search}`
    next()
  }

  return {
    name: 'bulbuli-quiz-page',
    configureServer(server) {
      server.middlewares.use(serveQuiz)
      // Print the quiz address under Vite's usual "Local:" line.
      const printUrls = server.printUrls
      server.printUrls = () => {
        printUrls()
        const base = server.resolvedUrls?.local?.[0]
        if (base) server.config.logger.info(`  ➜  HTML Quiz: ${base}quiz/`)
      }
    },
    configurePreviewServer(server) {
      server.middlewares.use(serveQuiz)
    },
  }
}

/**
 * main.jsx loads the arcade with a dynamic import(), so the browser only learns about it after main has run.
 * Naming its files in the HTML lets them download at the same time.
 */
function preloadArcadePlugin() {
  return {
    name: 'bulbuli-preload-arcade',
    transformIndexHtml: {
      order: 'post',
      handler(html, { bundle }) {
        const arcade = Object.values(bundle ?? {}).find((file) => file.type === 'chunk' && file.name === 'arcade-entry')
        if (!arcade || !html.includes('<div id="root">')) return html
        const tags = [{ tag: 'link', attrs: { rel: 'modulepreload', crossorigin: true, href: `/${arcade.fileName}` }, injectTo: 'head' }]
        for (const css of arcade.viteMetadata?.importedCss ?? []) {
          tags.push({ tag: 'link', attrs: { rel: 'preload', as: 'style', crossorigin: true, href: `/${css}` }, injectTo: 'head' })
        }
        return tags
      },
    },
  }
}

// Previews, local builds and dev servers must never talk to the production database.
// Values already in process.env win over .env files, so overriding them here is enough.
const supabaseEnv = resolveSupabaseEnv(
  { ...loadEnv('production', __dirname, 'VITE_STAGING_'), ...process.env },
  // read from the file itself: a variable set in the host's settings must not redefine "production"
  existsSync(path.join(__dirname, '.env')) ? committedSupabaseUrl(readFileSync(path.join(__dirname, '.env'), 'utf8')) : undefined,
)
if (supabaseEnv.override) Object.assign(process.env, supabaseEnv.override)
const effective = { ...loadEnv('production', __dirname, 'VITE_SUPABASE_'), ...supabaseEnv.override }
// only the check above may choose a schema, whatever the host's settings say
process.env.VITE_SUPABASE_SCHEMA = supabaseEnv.schema ?? ''
// account deletion and event analytics would act on the shared project outside the staging schema
if (supabaseEnv.schema) Object.assign(process.env, { VITE_ACCOUNT_DELETION: '', VITE_ANALYTICS: '' })
assertSafeConfig(supabaseEnv.target, effective.VITE_SUPABASE_URL, effective.VITE_SUPABASE_ANON_KEY)
console.log(`[supabase] this build targets: ${supabaseEnv.target}${supabaseEnv.schema ? ` (shared project, schema ${supabaseEnv.schema})` : ''}`)

/** Whatever the mode or .env file, only the listed variables may be in the bundle. */
const listedEnvOnly = {
  name: 'bulbuli-listed-env-only',
  configResolved: (config) => assertOnlyListedNames(Object.keys(config.env).filter((name) => name.startsWith('VITE_'))),
}

// https://vite.dev/config/
export default defineConfig({
  envPrefix: CLIENT_ENV_PREFIXES,
  plugins: [listedEnvOnly, react(), quizPagePlugin(), preloadArcadePlugin()],
  // The 3D stack is only reached through lazy import()s (registry.js → a game → its scene).
  // Pre-bundling it up front means the first time a 3D game is opened in `vite` dev, Vite doesn't
  // discover "new" dependencies, re-optimize and force a full page reload, which would wipe
  // HMR/Fast Refresh state mid-session. Keep the list to packages a lazy scene imports directly.
  optimizeDeps: {
    include: [
      'three',
      '@react-three/fiber',
      '@react-three/drei',
      'three/examples/jsm/controls/OrbitControls.js',
    ],
  },
  build: {
    chunkSizeWarningLimit: 1000, // raises the warning limit to 1000 kB
    rolldownOptions: {
      // Three HTML pages. share/math-hero/index.html only adds its own link-preview tags,
      // so a shared Math Hero link shows the Math Hero card in chat apps.
      input: {
        main: path.resolve(__dirname, 'index.html'),
        mathHeroShare: path.resolve(__dirname, 'share/math-hero/index.html'),
        // HTML Learning Quiz: a standalone page served at /quiz/ (see quizPagePlugin above)
        quiz: path.resolve(__dirname, 'quiz/index.html'),
      },
    },
  },
})
