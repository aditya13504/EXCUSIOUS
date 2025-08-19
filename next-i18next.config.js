module.exports = {
  i18n: {
    defaultLocale: 'en',
    locales: ['en', 'es', 'fr', 'de', 'hi'], // add more as needed
  },
  defaultNS: 'common',
  ns: ['common'],
  reloadOnPrerender: process.env.NODE_ENV === 'development'
};
