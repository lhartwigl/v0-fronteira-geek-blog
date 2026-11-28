import { NextResponse } from 'next/server'
import { getDb } from '@/lib/db'
import { escapeLikePattern } from '@/lib/request-validation.mjs'
import { z } from 'zod'

const pagination = z.object({
  page: z.coerce.number().int().min(1).max(10000),
  limit: z.coerce.number().int().min(1).max(48),
  search: z.string().trim().max(200).nullable(),
  category: z.string().max(100).nullable(),
})

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const parsed = pagination.safeParse({ page: searchParams.get('page') || '1', limit: searchParams.get('limit') || '12', search: searchParams.get('search'), category: searchParams.get('category') })
    if (!parsed.success) return NextResponse.json({ error: 'Parâmetros de busca inválidos.' }, { status: 400 })
    const { page, limit, category, search } = parsed.data
    const offset = (page - 1) * limit

    const sql = getDb()

    let posts
    let countResult

    if (search) {
      const pattern = `%${escapeLikePattern(search)}%`
      ;[posts, countResult] = await Promise.all([
        sql`
          SELECT p.*, c.name as category_name, c.slug as category_slug,
                 u.name as author_name, u.avatar_url as author_avatar
          FROM posts p
          LEFT JOIN categories c ON p.category_id = c.id
          LEFT JOIN users u ON p.author_id = u.id
          WHERE p.status = 'published'
            AND (p.title ILIKE ${pattern} ESCAPE '\\' OR p.content ILIKE ${pattern} ESCAPE '\\')
          ORDER BY p.created_at DESC
          LIMIT ${limit} OFFSET ${offset}
        `,
        sql`
          SELECT COUNT(*) as total FROM posts
          WHERE status = 'published'
            AND (title ILIKE ${pattern} ESCAPE '\\' OR content ILIKE ${pattern} ESCAPE '\\')
        `,
      ])
    } else if (category) {
      ;[posts, countResult] = await Promise.all([
        sql`
          SELECT p.*, c.name as category_name, c.slug as category_slug,
                 u.name as author_name, u.avatar_url as author_avatar
          FROM posts p
          LEFT JOIN categories c ON p.category_id = c.id
          LEFT JOIN users u ON p.author_id = u.id
          WHERE p.status = 'published' AND c.slug = ${category}
          ORDER BY p.created_at DESC
          LIMIT ${limit} OFFSET ${offset}
        `,
        sql`
          SELECT COUNT(*) as total FROM posts p
          LEFT JOIN categories c ON p.category_id = c.id
          WHERE p.status = 'published' AND c.slug = ${category}
        `,
      ])
    } else {
      ;[posts, countResult] = await Promise.all([
        sql`
          SELECT p.*, c.name as category_name, c.slug as category_slug,
                 u.name as author_name, u.avatar_url as author_avatar
          FROM posts p
          LEFT JOIN categories c ON p.category_id = c.id
          LEFT JOIN users u ON p.author_id = u.id
          WHERE p.status = 'published'
          ORDER BY p.created_at DESC
          LIMIT ${limit} OFFSET ${offset}
        `,
        sql`
          SELECT COUNT(*) as total FROM posts WHERE status = 'published'
        `,
      ])
    }

    const total = Number(countResult[0]?.total || 0)

    return NextResponse.json({
      posts,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    })
  } catch (error) {
    console.error('Posts API error:', error)
    return NextResponse.json({ error: 'Não foi possível carregar as matérias.' }, { status: 500 })
  }
}
