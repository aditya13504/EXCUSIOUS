import Document, { Html, Head, Main, NextScript } from 'next/document';

function ThemeScript() {
  const code = `(() => {
    try {
      const k = 'ie-theme';
      const stored = localStorage.getItem(k);
      const prefers = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
      const theme = stored || (prefers ? 'dark' : 'light');
      if (theme === 'dark') document.documentElement.classList.add('dark');
      else document.documentElement.classList.remove('dark');
    } catch {}
  })();`;
  return <script dangerouslySetInnerHTML={{ __html: code }} />;
}

export default class MyDocument extends Document {
  render() {
    return (
  <Html>
        <Head />
        <body>
          <ThemeScript />
          <Main />
          <NextScript />
        </body>
      </Html>
    );
  }
}
