import { NextResponse, type NextRequest } from "next/server"
import { z } from "zod"
import { authenticated } from '@/lib/access'
import { getDb } from "@/lib/db"

const avatarUrlSchema = z
  .string()
  .trim()
  .max(2048)
  .refine((value) => {
    if (!value) return true
    try {
      const parsed = new URL(value)
      return parsed.protocol === 'https:' && !parsed.username && !parsed.password
    } catch {
      return false
    }
  })

const profileInput = z.object({
  name: z.string().trim().min(1).max(255),
  bio: z.string().trim().max(300).nullable().optional().transform((v) => v ?? ""),
  avatar_url: avatarUrlSchema.nullable().optional().transform((v) => v ?? ""),
})

export async function GET(request: Request) {
  const session = await authenticated(request, false)
  if (session instanceof Response) return session

  const sql = getDb()
  const users = await sql`
    SELECT id, name, email, avatar_url, bio, role FROM users WHERE id = ${session.userId}
  `

  if (users.length === 0) {
    return NextResponse.json({ error: "Usuário não encontrado." }, { status: 404 })
  }

  return NextResponse.json(users[0])
}

export async function PUT(request: NextRequest) {
  const session = await authenticated(request, false)
  if (session instanceof Response) return session

  try {
    const rawBody = await request.json().catch(() => null)
    const parsed = profileInput.safeParse(rawBody)

    if (!parsed.success) {
      return NextResponse.json({ error: "Confira o nome, a biografia (até 300 caracteres) e a URL HTTPS do avatar." }, { status: 400 })
    }

    const { name, bio, avatar_url } = parsed.data
    const sql = getDb()
    const updated = await sql`
      UPDATE users
      SET name = ${name}, bio = ${bio}, avatar_url = ${avatar_url}
      WHERE id = ${session.userId}
      RETURNING id, name, email, avatar_url, bio, role
    `

    return NextResponse.json(updated[0])
  } catch (error) {
    console.error("Profile update error:", error)
    return NextResponse.json({ error: "Não foi possível atualizar o perfil." }, { status: 500 })
  }
}
