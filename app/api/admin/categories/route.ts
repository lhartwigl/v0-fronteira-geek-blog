import { NextResponse } from 'next/server'
import { z } from 'zod'
import { getDb } from '@/lib/db'
import { authenticated } from '@/lib/access'
import { slugify } from '@/lib/slugify'

const categoryInput = z.object({
  name: z.string().trim().min(1).max(100),
})

export async function GET(request: Request) {
  const session = await authenticated(request)
  if (session instanceof Response) return session
  const sql = getDb()
  const categories = await sql`SELECT * FROM categories ORDER BY name`
  return NextResponse.json({ categories })
}

export async function POST(request: Request) {
  const session = await authenticated(request, true)
  if (session instanceof Response) return session

  try {
    const rawBody = await request.json().catch(() => null)
    const parsed = categoryInput.safeParse(rawBody)
    if (!parsed.success) {
      return NextResponse.json({ error: 'Informe um nome de categoria válido (até 100 caracteres).' }, { status: 400 })
    }

    const { name } = parsed.data
    const slug = slugify(name).slice(0, 100)
    if (!slug) {
      return NextResponse.json({ error: 'O nome da categoria precisa conter letras ou números.' }, { status: 400 })
    }

    const sql = getDb()
    const result = await sql`
      INSERT INTO categories (name, slug) VALUES (${name}, ${slug})
      ON CONFLICT DO NOTHING
      RETURNING *
    `
    if (!result.length) {
      return NextResponse.json({ error: 'Já existe uma categoria com esse nome ou slug.' }, { status: 409 })
    }

    return NextResponse.json({ category: result[0] }, { status: 201 })
  } catch (error) {
    console.error('Create category error:', error)
    return NextResponse.json({ error: 'Não foi possível criar a categoria.' }, { status: 500 })
  }
}
