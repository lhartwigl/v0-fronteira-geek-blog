import { put } from '@vercel/blob'
import { NextResponse, type NextRequest } from 'next/server'
import { authenticated } from '@/lib/access'
import { getDb } from '@/lib/db'
import { validateImageUpload } from '@/lib/upload-security.mjs'

export async function POST(request: NextRequest) {
  const session = await authenticated(request, false)
  if (session instanceof Response) return session

  try {
    const formData = await request.formData()
    const file = formData.get('file')

    if (!(file instanceof File)) {
      return NextResponse.json({ error: 'Nenhum arquivo enviado.' }, { status: 400 })
    }

    const bytes = new Uint8Array(await file.arrayBuffer())
    const validation = validateImageUpload({ name: file.name, type: file.type, size: file.size }, bytes)
    if (!validation.ok) {
      return NextResponse.json({ error: validation.error }, { status: 400 })
    }

    const blob = await put(`fronteira-geek/${Date.now()}-${validation.filename}`, Buffer.from(bytes), {
      access: 'public',
      contentType: validation.mime,
    })

    // Track in media table
    const sql = getDb()
    await sql`
      INSERT INTO media (url, filename, mimetype, size, uploaded_by)
      VALUES (${blob.url}, ${validation.filename}, ${validation.mime}, ${bytes.byteLength}, ${session.userId})
    `

    return NextResponse.json({
      url: blob.url,
      filename: validation.filename,
      size: bytes.byteLength,
      type: validation.mime,
    })
  } catch (error) {
    console.error('Upload failed:', error)
    return NextResponse.json({ error: 'Não foi possível enviar o arquivo.' }, { status: 500 })
  }
}
