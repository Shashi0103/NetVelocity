// ThemeScript - Prevents flash of unstyled content for dark mode

export function ThemeScript() {
  const script = `
    (function() {
      try {
        var theme = localStorage.getItem('netvelocity_theme');
        var prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        if (theme === 'dark' || (!theme && prefersDark)) {
          document.documentElement.classList.add('dark');
        }
      } catch(e) {}
    })();
  `;

  return (
    <script
      dangerouslySetInnerHTML={{ __html: script }}
      suppressHydrationWarning
    />
  );
}
