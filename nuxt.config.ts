// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2024-11-01',
  devtools: { enabled: true },
  css: ['~/assets/styles/theme.css'],
  modules: [
    '@nuxt/fonts',
    '@nuxt/icon',
    'nuxt-quasar-ui',
    '@vueuse/nuxt',
    '@nuxt/test-utils/module',
  ],
  fonts: {
    families: [
      { name: 'Inter', provider: 'google', weights: [400, 500, 600, 700] },
      { name: 'JetBrains Mono', provider: 'google', weights: [400, 500] },
    ],
    defaults: {
      subsets: ['latin'],
    },
  },
  quasar: {
    components: {
      defaults: {
        QBtn: {
          dense: true,
          unelevated: true,
          rounded: true,
        },
        QInput: {
          dense: true,
          outlined: true,
          stackLabel: true,
        },
        QToggle: {
          dense: true,
        },
      },
    },
  },
})
