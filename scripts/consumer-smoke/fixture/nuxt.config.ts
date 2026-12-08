// A consumer site as 0.9.x sites are written: extends fugue-ui-base, declares fonts, imports its own Tailwind 4 stylesheet.
export default defineNuxtConfig({
  extends: ['@altafusion/fugue-ui-base'],
  css: ['~/assets/css/main.css'],
  fonts: {
    families: [
      { name: 'Noto Sans', provider: 'google', weights: [400, 700], global: true },
      { name: 'DM Mono', provider: 'google' },
    ],
  },
})
