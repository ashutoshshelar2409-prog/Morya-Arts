import type {APIRoute} from 'astro'
import {getCategories, getProducts} from '../lib/sanity'

export const GET: APIRoute = async ({site}) => {
  const baseUrl = (site?.href || 'https://morya-arts.vercel.app').replace(/\/$/, '')
  const [categories, products] = await Promise.all([getCategories(), getProducts()])

  const urls: string[] = [
    `${baseUrl}/`,
    `${baseUrl}/reviews`,
    `${baseUrl}/about`,
    ...categories.map((c) => `${baseUrl}/category/${c.slug}`),
    ...products.map((p) => `${baseUrl}/product/${p.slug}`),
  ]

  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((url) => `  <url><loc>${url}</loc></url>`).join('\n')}
</urlset>`

  return new Response(body, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
    },
  })
}
