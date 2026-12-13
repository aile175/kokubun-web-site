// Existing GitHub Pages bookmarks keep their plan, demo and section links.
// Cloudflare builds omit this script. Local previews stay on the local site.
(() => {
  if (location.hostname !== 'aile175.github.io' ||
      !location.pathname.startsWith('/kokubun-web-site/')) return;

  const page = document.currentScript.dataset.page;
  if (!page || !page.startsWith('/')) return;
  location.replace('https://kokubun-web.com' + page + location.search + location.hash);
})();
