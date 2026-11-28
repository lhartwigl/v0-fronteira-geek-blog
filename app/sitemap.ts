import { getDb } from '@/lib/db'
import { normalizeSiteUrl } from '@/lib/request-validation.mjs'
import type { MetadataRoute } from 'next'

export const dynamic = 'force-dynamic'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = normalizeSiteUrl(process.env.NEXT_PUBLIC_SITE_URL)
  const sql = getDb()

  const [posts, categories, authors] = await Promise.all([
    sql`SELECT slug, updated_at FROM posts WHERE status = 'published' ORDER BY updated_at DESC`,
    sql`SELECT slug FROM categories`,
    sql`
      SELECT id, updated_at FROM users
      WHERE role IN ('ADMIN', 'AUTHOR')
         OR EXISTS (SELECT 1 FROM posts pub WHERE pub.author_id = users.id AND pub.status = 'published')
      ORDER BY id ASC
    `,
  ])

  const postUrls = posts.map((post: Record<string, unknown>) => ({
    url: `${baseUrl}/post/${post.slug}`,
    lastModified: new Date(post.updated_at as string),
    changeFrequency: 'weekly' as const,
    priority: 0.8,
  }))

  const categoryUrls = categories.map((cat: Record<string, unknown>) => ({
    url: `${baseUrl}/category/${cat.slug}`,
    changeFrequency: 'daily' as const,
    priority: 0.6,
  }))

  const authorUrls = authors.map((author: Record<string, unknown>) => ({
    url: `${baseUrl}/autor/${author.id}`,
    lastModified: author.updated_at ? new Date(author.updated_at as string) : undefined,
    changeFrequency: 'weekly' as const,
    priority: 0.5,
  }))

  return [
    {
      url: baseUrl,
      changeFrequency: 'daily',
      priority: 1,
    },
    {
      url: `${baseUrl}/sobre`,
      changeFrequency: 'monthly',
      priority: 0.6,
    },
    {
      url: `${baseUrl}/autor`,
      changeFrequency: 'weekly',
      priority: 0.6,
    },
    {
      url: `${baseUrl}/contato`,
      changeFrequency: 'monthly',
      priority: 0.5,
    },
    ...categoryUrls,
    ...authorUrls,
    ...postUrls,
  ]
}
