module.exports = {
  // Next.js requires PostCSS plugins to be specified as strings or an object map, not functions.
  // Tailwind v3/v4 both work when declared as strings here.
  plugins: {
  '@tailwindcss/postcss': {},
    autoprefixer: {},
  },
};
