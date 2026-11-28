import { NextResponse, type NextRequest } from 'next/server'
import { getDb } from '@/lib/db'
import { authenticated } from '@/lib/access'
import { parsePositiveIntId } from '@/lib/request-validation.mjs'

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await authenticated(request, true)
  if (session instanceof Response) return session

  try {
    const { id } = await params
    const categoryId = parsePositiveIntId(id)
    if (categoryId === null) {
      return NextResponse.json({ error: 'Identificador de categoria inválido.' }, { status: 400 })
    }
    const sql = getDb()
    await sql`DELETE FROM categories WHERE id = ${categoryId}`
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Delete category error:', error)
    return NextResponse.json({ error: 'Não foi possível excluir a categoria.' }, { status: 500 })
  }
}
