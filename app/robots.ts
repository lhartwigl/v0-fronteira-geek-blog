import type { MetadataRoute } from 'next'
import { normalizeSiteUrl } from '@/lib/request-validation.mjs'

export default function robots(): MetadataRoute.Robots {
  const baseUrl = normalizeSiteUrl(process.env.NEXT_PUBLIC_SITE_URL)
  return { rules: { userAgent: '*', allow: '/', disallow: ['/admin', '/api/'] }, sitemap: `${baseUrl}/sitemap.xml` }
}
