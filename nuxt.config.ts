import { readdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { join } from 'node:path'

const SITE_URL =
  process.env.NODE_ENV === 'development'
    ? 'http://localhost:3000/'
    : 'https://www.ec-nordbund.de/'

const contentDir = fileURLToPath(new URL('./content', import.meta.url))

/**
 * Dateinamen ohne .md-Endung (= alte @nuxt/content-v1-Slugs bzw. neue stems).
 */
function contentStems(subDir: string): string[] {
  return readdirSync(join(contentDir, subDir))
    .filter((f) => f.endsWith('.md'))
    .map((f) => f.replace(/\.md$/, ''))
}

const vuetifyThemeColors = {
  primary: '#92c355',
  // Vuetify 2 setzte auf farbigen Flächen immer weißen Text; Vuetify 4
  // errechnet sonst Kontrastfarben (schwarz auf dem hellen Grün)
  'on-primary': '#ffffff',
  'on-error': '#ffffff',
  'on-success': '#ffffff',
  dunkelGrau: '#282925',
  neonOrange: '#fac189',
  offWihte: '#f8f5f4',
  lila: '#583a70',
  dunkelRot: '#903557',
  dunkelGruen: '#1f5533',
  ocker: '#bc946d',
  koralle: '#ea4c60',
  hellBlau: '#70b6d4',
  hellGrau: '#5d5d5c',
  ecOrange: '#ea571d',
  dunkelBlau: '#445d9d',
  gelb: '#ffd633',
  flieder: '#9184be',

  up: '#4eb3d8',
  out: '#fac189',
  with: '#9c8aa8',
  in: '#92c355',

  vgRot: '#c30a1e',
  vgBlau: '#0f3d8c',

  // Standard colors
  accent: '#583a70', // lila
  secondary: '#282925', // dunkelGrau
  info: '#70b6d4', // hellBlau
  warning: '#ffd633', // gelb
  error: '#ea4c60', // koralle
  success: '#92c355', // grün (primary)

  // Gradient (alt: 'gradient-left'/'gradient-right' → camelCase, CSS-Var: --v-theme-gradientLeft)
  gradientLeft: '#a3cf4b',
  gradientRight: '#5da635',

  // Social
  facebook: '#1877f2',
  instagram: '#c32aa3',
  youtube: '#f00',
}

const BASE_URL = process.env.EC_SET_BASE ?? '/'

export default defineNuxtConfig({
  compatibilityDate: '2026-08-31',

  modules: [
    'vuetify-nuxt-module',
    '@nuxt/content',
    '@nuxtjs/sitemap',
    '@nuxtjs/leaflet',
    '@nuxt/eslint',
  ],

  app: {
    baseURL: process.env.EC_SET_BASE ?? '/',

    head: {
      titleTemplate: '%s | EC-Nordbund',
      htmlAttrs: {
        lang: 'de',
      },
      meta: [
        {
          name: 'google-site-verification',
          content: 'vSmp7129Uj6Kdz8krkwXDruN7HNXYYeCRfGJgBQuCKI',
        },
        // Open Graph
        { property: 'og:site_name', content: 'EC-Nordbund' },
        { property: 'og:type', content: 'website' },
        { property: 'og:url', content: SITE_URL },
        { property: 'og:image', content: `${SITE_URL}card.png` },
        // Twitter Card
        { name: 'twitter:card', content: 'summary_large_image' },
        { name: 'twitter:url', content: SITE_URL },
        { name: 'twitter:title', content: 'EC-Nordbund' },
        { name: 'twitter:image', content: `${SITE_URL}card.png` },
        { name: 'twitter:image:alt', content: 'Seite des EC-Nordbundes' },
        { name: 'theme-color', content: '#92c355' },
      ],
      link: [
        // absolut zur Base: relative hrefs brachen auf verschachtelten
        // Routen (/orte/karlsminde/favicon_512.png -> 404)
        { rel: 'icon', href: `${BASE_URL}favicon_512.png` },
        { rel: 'manifest', href: `${BASE_URL}manifest.webmanifest` },
        { rel: 'apple-touch-icon', href: `${BASE_URL}apple-icon.png` },
        { rel: 'preconnect', href: 'https://losungen.ec-nordbund.de' },
        { rel: 'preconnect', href: 'https://api.ec-nordbund.de' },
      ],
    },
  },

  css: [
    // 300/900 werden von font-weight-light/-black gebraucht: der Symbolfont
    // ist als 'Montserrat' in JEDEM Gewicht registriert — fehlt das echte
    // Face, fallen Buchstaben auf die Browser-Serifenschrift zurück
    '@fontsource/montserrat/latin-300.css',
    '@fontsource/montserrat/latin-400.css',
    '@fontsource/montserrat/latin-500.css',
    '@fontsource/montserrat/latin-600.css',
    '@fontsource/montserrat/latin-700.css',
    '@fontsource/montserrat/latin-900.css',
    '~/assets/styles/global.scss',
  ],

  runtimeConfig: {
    public: {
      EC_BASE: process.env.EC_SET_BASE ?? '/',
    },
  },

  vuetify: {
    moduleOptions: {
      // Sass-Konfiguration (ersetzt customVariables/variables-vuetify.scss):
      // $color-pack, $body-font-family und die MD2-Typografie-Klassen.
      // Pfad relativ zum srcDir (app/).
      styles: { configFile: 'assets/styles/settings.scss' },
    },
    vuetifyOptions: {
      theme: {
        defaultTheme: 'light',
        variations: false,
        themes: {
          light: {
            colors: vuetifyThemeColors,
          },
        },
      },
      icons: {
        defaultSet: 'mdi-svg',
      },
      // Vuetify 2 renderte Eingabefelder 'underlined'; Vuetify-4-Default
      // wäre 'filled' (graue Boxen) — Alt-Optik für alle Formulare erhalten
      defaults: {
        VTextField: { variant: 'underlined' },
        VTextarea: { variant: 'underlined' },
        VSelect: { variant: 'underlined' },
        VAutocomplete: { variant: 'underlined' },
        VCombobox: { variant: 'underlined' },
      },
      // Alt-Setup registrierte alle Vuetify-Direktiven global (v-ripple, v-scroll in Verwendung)
      directives: true,
      // vuetify-nuxt-module lädt die Vuetify-Locale-Messages anhand des Namens
      localeMessages: ['de'],
      locale: {
        locale: 'de',
        fallback: 'de',
      },
    },
  },

  site: {
    url: 'https://www.ec-nordbund.de',
  },

  content: {
    build: {
      markdown: {
        // 118 Alt-Content-Dateien enthalten rohes HTML (<img>, YouTube-
        // <iframe>, <video> …). CommonMark zieht den Fließtext hinter so
        // einem Tag mit in den HTML-Block; rehype-raw (MDC-Default) parst
        // ihn zu einem Root-Text-Node — und MDCs Compiler VERWIRFT Text-
        // Nodes auf Root-Ebene. nuxt-content v1 renderte diesen Text (z. B.
        // fehlte sonst der halbe Post 'der-nordbund-sagt-danke'). Der
        // post-Hook läuft nach rehype-raw und vor dem Compiler und wickelt
        // Root-Text in <p>, damit er überlebt. (mdc.config.ts wird von
        // @nuxt/content ohne das eigenständige MDC-Modul nicht eingesammelt,
        // daher inline via configs.)
        // 'configs' fehlt im deklarierten Options-Typ, wird aber vom
        // markdown-Transformer wörtlich an parseMarkdown durchgereicht
        // (inlineOptions.configs) — daher der Spread-Cast
        ...({
          configs: [
            {
              unified: {
                post: (processor: {
                  use: (plugin: () => unknown) => unknown
                }) =>
                  processor.use(function wrapRootTextNodes() {
                    return (tree: {
                      children: Array<{ type: string; value?: string }>
                    }) => {
                      tree.children = tree.children.map((node) =>
                        node.type === 'text' && node.value?.trim()
                          ? {
                              type: 'element',
                              tagName: 'p',
                              properties: {},
                              children: [node],
                            }
                          : node,
                      )
                    }
                  }),
              },
            },
          ],
        } as Record<string, unknown>),
      },
    },
  },

  sitemap: {
    exclude: [
      '/anmeldung/**',
      '/404',
      '/blog/all',
      '/empty',
      '/orte',
      '/admin',
      // Ziele toter Alt-Content-Links: werden vom Crawler als leere Seiten
      // prerendert und würden sonst in der Sitemap landen (Alt hatte sie nicht)
      '/blog/veranstaltung',
      '/veranstaltungen/teilnahmebedingungen',
      // Nicht verlinkt und (noch) nicht beworben -- dann gehoert die Seite
      // auch nicht in die Sitemap.
      '/kalender',
    ],
    sources: ['/api/__sitemap__/urls'],
  },

  nitro: {
    prerender: {
      crawlLinks: true,
      routes: ['/'],
      // Alt-Content enthält tote interne Links (uraltes /veranstaltung/<id>/…-
      // Schema, 'www.…' ohne Protokoll). Nuxt 2 generate hat die toleriert;
      // Content-Repo wird nicht bereinigt → nur warnen, Build nicht abbrechen.
      failOnError: false,
    },
  },

  hooks: {
    'prerender:routes'(ctx) {
      // fs-basiert (unabhängig von @nuxt/content-Interna):
      // stems = Dateinamen ohne .md = alte Slugs (CamelCase/Umlaute bleiben erhalten)
      const blogStems = contentStems('blog')

      for (const stem of blogStems) {
        ctx.routes.add(`/blog/${stem}`)
      }

      // Blog-Pagination: /blog/1 .. /blog/ceil(n/10)
      for (let i = 1; i <= Math.ceil(blogStems.length / 10); i++) {
        ctx.routes.add(`/blog/${i}`)
      }

      for (const stem of contentStems('veranstaltung')) {
        ctx.routes.add(`/veranstaltungen/${stem}`)
      }

      // Kalender-Abo als statische Datei: /kalender.ics wird mitgerendert und
      // liegt danach in .output/public. Muss hier stehen, weil nichts auf der
      // Seite darauf verlinkt -- der Crawler findet die Route also nicht.
      ctx.routes.add('/kalender.ics')

      for (const stem of contentStems('ort')) {
        ctx.routes.add(`/orte/${stem}`)
      }

      // Jahreskalender: explizit, unabhängig davon, ob der Crawler ihn über
      // die Links (Veranstaltungen, Footer) findet.
      ctx.routes.add('/kalender')

      // Statische Seiten explizit (Crawler-unabhängig)
      for (const route of [
        '/blog',
        '/veranstaltungen',
        '/orte',
        '/orte/karlsminde',
        '/datenschutz',
        '/downloads',
        '/impressum',
        '/teilnahmebedingungen',
        '/krisenintervention',
        '/shop',
        '/404',
        // Alt-Build hatte nur /anmeldung/token statisch; die tokenlose
        // Mitarbeiter-Anmeldung lief über den SPA-Fallback — jetzt statisch
        '/anmeldung/mitarbeiter',
      ]) {
        ctx.routes.add(route)
      }
    },
  },
})
