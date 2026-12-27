// Google aur social media ke liye website ki maloomat. Yahan ka text sirf search results aur link previews mein aata hai.
import { hero, links, allProjects, research } from './src/data/content.js'

// Asal pata deploy ke waqt khud mil jata hai: GitHub Pages par SITE_URL (deploy.yml), Vercel par us ka apna variable.
const host = process.env.SITE_URL || process.env.VERCEL_PROJECT_PRODUCTION_URL || 'aishamunirweb-art.github.io'
export const siteUrl = `https://${host.replace(/^https?:\/\//, '').replace(/\/+$/, '')}`

const name = `${hero.firstName} ${hero.lastName}`
export const title = `${name} | Full-stack web developer in Pakistan`
export const description =
  'Ayesha Muneer is a full-stack web developer and final-year CS student in Vehari, Pakistan. See projects in React, Node.js and C#, and Roman Urdu AI research.'

const person = {
  '@type': 'Person',
  '@id': `${siteUrl}/#ayesha`,
  name,
  url: `${siteUrl}/`,
  image: `${siteUrl}/og-image.jpg`,
  jobTitle: 'Full-stack web developer',
  description,
  address: { '@type': 'PostalAddress', addressLocality: 'Vehari', addressRegion: 'Punjab', addressCountry: 'PK' },
  affiliation: { '@type': 'CollegeOrUniversity', name: 'COMSATS University Islamabad, Vehari Campus' },
  knowsAbout: ['React', 'Node.js', 'Express', 'MongoDB', 'C#', 'Natural language processing', 'Roman Urdu'],
  sameAs: [links.github, links.linkedin, links.x],
}
export const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    { '@type': 'WebSite', '@id': `${siteUrl}/#website`, url: `${siteUrl}/`, name: `${name} portfolio`, inLanguage: 'en', publisher: { '@id': person['@id'] } },
    { '@type': 'ProfilePage', '@id': `${siteUrl}/#page`, url: `${siteUrl}/`, name: title, isPartOf: { '@id': `${siteUrl}/#website` }, mainEntity: { '@id': person['@id'] } },
    person,
  ],
}

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

// JavaScript band ho to (kuch search engines aur link previews) yeh saada text nazar aata hai
const plain = `<noscript><main style="max-width:44rem;margin:0 auto;padding:2rem;color:#fff;font-family:sans-serif">
<h1>${esc(name)}</h1><p>${esc(hero.headline)}. ${esc(hero.intro)}</p>
<h2>Projects</h2><ul>${allProjects.map((p) => `<li>${esc(p.name)}${p.headline ? `: ${esc(p.headline)}` : ''}</li>`).join('')}</ul>
<h2>Research</h2><p>${esc(research.title)}</p>
<p><a href="${links.cv}">Download CV</a>, <a href="${links.github}">GitHub</a>, <a href="${links.linkedin}">LinkedIn</a></p>
</main></noscript>`

// Vite plugin: index.html mein tags, aur robots.txt aur sitemap.xml
export function seo() {
  const image = `${siteUrl}/og-image.jpg`
  const meta = (key, value, content) => ({ tag: 'meta', attrs: { [key]: value, content }, injectTo: 'head' })
  return {
    name: 'portfolio-seo',
    transformIndexHtml: {
      order: 'pre',
      handler: (html) => ({
        html: html.replace('<!--plain-->', plain),
        tags: [
          { tag: 'title', children: esc(title), injectTo: 'head' },
          meta('name', 'description', description),
          meta('name', 'author', name),
          meta('name', 'robots', 'index, follow, max-image-preview:large'),
          { tag: 'link', attrs: { rel: 'canonical', href: `${siteUrl}/` }, injectTo: 'head' },
          meta('property', 'og:type', 'profile'),
          meta('property', 'og:site_name', `${name} portfolio`),
          meta('property', 'og:title', title),
          meta('property', 'og:description', description),
          meta('property', 'og:url', `${siteUrl}/`),
          meta('property', 'og:image', image),
          meta('property', 'og:image:width', '1200'),
          meta('property', 'og:image:height', '630'),
          meta('property', 'og:image:alt', `${name}, full-stack web developer`),
          meta('name', 'twitter:card', 'summary_large_image'),
          meta('name', 'twitter:title', title),
          meta('name', 'twitter:description', description),
          meta('name', 'twitter:image', image),
          { tag: 'script', attrs: { type: 'application/ld+json' }, children: JSON.stringify(jsonLd).replace(/</g, '\\u003c'), injectTo: 'head' },
        ],
      }),
    },
    generateBundle() {
      const today = new Date().toISOString().slice(0, 10)
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}/sitemap.xml\n` })
      this.emitFile({
        type: 'asset',
        fileName: 'sitemap.xml',
        source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url>\n    <loc>${siteUrl}/</loc>\n    <lastmod>${today}</lastmod>\n  </url>\n</urlset>\n`,
      })
    },
  }
}
