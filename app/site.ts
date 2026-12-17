// Canonical origin of the live site. Vercel redirects the bare domain to www,
// so every absolute URL we emit (canonical, Open Graph, sitemap, JSON-LD) must
// use www too, otherwise crawlers see URLs that redirect.
export const SITE_URL = "https://www.finemotorsllc.com";
