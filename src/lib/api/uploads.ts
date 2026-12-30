/**
 * A link from the API, as this site shows it. Files the platform keeps
 * (/uploads/…) are served through this site's own address (see `rewrites`
 * in next.config.ts), so the backend's address never reaches the page.
 * Links to anywhere else stay as they are.
 */
export function siteLink(url: string | null | undefined) {
  if (!url) return undefined;
  try {
    const { pathname } = new URL(url);
    return pathname.startsWith("/uploads/") ? pathname : url;
  } catch {
    return url; // Already a path on this site.
  }
}
