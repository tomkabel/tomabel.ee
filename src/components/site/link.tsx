import { forwardRef } from 'react';
import { Link as RouterLink, type LinkProps } from 'react-router-dom';
import { isStaticPage } from '../../content/static-pages';

// Canonical internal paths end in "/" (GitHub Pages serves dir/index.html and
// 301s the slash-less form). Every internal link goes through this so the
// prerendered HTML links straight to the canonical URL. Query and hash survive.
export function withSlash(to: string): string {
  const m = /^([^?#]*)(.*)$/.exec(to)!;
  const path = m[1] ?? '', rest = m[2] ?? '';
  if (!path.startsWith('/') || path.endsWith('/') || /\.[a-z0-9]+$/i.test(path)) return to;
  return `${path}/${rest}`;
}

// Vendored static pages (content/static-pages.ts) have no client route, so they
// get a real <a> and a full page load, minus the props only RouterLink knows.
const routerOnly = ['replace', 'state', 'reloadDocument', 'preventScrollReset', 'relative', 'viewTransition'];

const Link = forwardRef<HTMLAnchorElement, LinkProps>(({ to, ...props }, ref) => {
  if (typeof to === 'string' && isStaticPage(to.split(/[?#]/)[0] ?? '')) {
    const anchorProps = Object.fromEntries(Object.entries(props).filter(([k]) => !routerOnly.includes(k)));
    return <a ref={ref} href={withSlash(to)} {...anchorProps} />;
  }
  return <RouterLink ref={ref} to={typeof to === 'string' ? withSlash(to) : to} {...props} />;
});
Link.displayName = 'Link';

export default Link;
