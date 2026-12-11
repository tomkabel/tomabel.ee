// Routes served as vendored static builds from public/, not by the React app.
// - App.tsx has no <Route> for them; components/site/link.tsx renders a plain
//   <a> so a click does a full page load instead of falling into NotFound.
// - scripts/spa-routes.mjs does not emit a shell for them (it would overwrite
//   the vendored index.html) and fails the build if the vendored page is missing.
// - routeMeta keeps their entry so they stay in sitemap.xml; page-dates.mjs
//   dates them from the last commit touching the vendored directory.
// Vendored by scripts/sync-sok-edition.sh.
export const staticPages: Record<string, string> = {
  '/disclosures/why-vlms-break-client-side-anti-fraud': 'public/disclosures/why-vlms-break-client-side-anti-fraud',
};

export const isStaticPage = (path: string): boolean => path.replace(/\/+$/, '') in staticPages;
