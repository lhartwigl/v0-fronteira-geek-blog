import test from 'node:test'
import assert from 'node:assert/strict'
import { createRequire, Module } from 'node:module'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import ts from 'typescript'
import { detectImageMime, MAX_UPLOAD_BYTES, sanitizeFilename, validateImageUpload } from '../lib/upload-security.mjs'
import { DEFAULT_SITE_URL, escapeLikePattern, normalizeSiteUrl, parsePositiveIntId, parsePositivePage } from '../lib/request-validation.mjs'

const require = createRequire(import.meta.url)
function loadTs(relative, overrides) {
  const filename = fileURLToPath(new URL(relative, import.meta.url))
  const mod = new Module(filename)
  mod.filename = filename
  mod.require = (id) => (Object.hasOwn(overrides, id) ? overrides[id] : require(id))
  mod._compile(ts.transpileModule(readFileSync(filename, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText, filename)
  return mod.exports
}

const PNG_BYTES = Uint8Array.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d])
const JPEG_BYTES = Uint8Array.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00, 0x01])
const GIF_BYTES = new TextEncoder().encode('GIF89a\x01\x00\x01\x00\x00\x00')
const WEBP_BYTES = new TextEncoder().encode('RIFF\x24\x00\x00\x00WEBPVP8 ')
const AVIF_BYTES = Uint8Array.from([0x00, 0x00, 0x00, 0x18, 0x66, 0x74, 0x79, 0x70, 0x61, 0x76, 0x69, 0x66, 0x00, 0x00, 0x00, 0x00])
const HTML_BYTES = new TextEncoder().encode('<html><script>alert(1)</script></html>')

test('detectImageMime reconhece assinaturas reais de JPEG, PNG, GIF, WebP e AVIF e rejeita conteúdo forjado', () => {
  assert.equal(detectImageMime(PNG_BYTES), 'image/png')
  assert.equal(detectImageMime(JPEG_BYTES), 'image/jpeg')
  assert.equal(detectImageMime(GIF_BYTES), 'image/gif')
  assert.equal(detectImageMime(WEBP_BYTES), 'image/webp')
  assert.equal(detectImageMime(AVIF_BYTES), 'image/avif')
  assert.equal(detectImageMime(HTML_BYTES), null)
  assert.equal(detectImageMime(new Uint8Array(4)), null)
})

test('validateImageUpload bloqueia MIME divergente, arquivo vazio ou acima de 4 MB e sanitiza nome', () => {
  const valid = validateImageUpload({ name: '../../../Capa Geek 2026!.JPG', type: 'image/png', size: PNG_BYTES.length }, PNG_BYTES)
  assert.equal(valid.ok, true)
  assert.equal(valid.filename, 'capa-geek-2026.png')
  assert.equal(valid.mime, 'image/png')

  assert.equal(validateImageUpload({ name: 'fake.png', type: 'image/png', size: HTML_BYTES.length }, HTML_BYTES).ok, false)
  assert.equal(validateImageUpload({ name: 'mismatch.jpg', type: 'image/jpeg', size: PNG_BYTES.length }, PNG_BYTES).ok, false)
  assert.equal(validateImageUpload({ name: 'empty.png', type: 'image/png', size: 0 }, PNG_BYTES).ok, false)
  assert.equal(validateImageUpload({ name: 'huge.png', type: 'image/png', size: MAX_UPLOAD_BYTES + 1 }, PNG_BYTES).ok, false)
  assert.equal(sanitizeFilename('////...', 'image/webp'), 'imagem.webp')
})

test('helpers de validação tratam IDs, paginação, curingas LIKE e URL canônica', () => {
  assert.equal(parsePositiveIntId('42'), 42)
  assert.equal(parsePositiveIntId(7), 7)
  assert.equal(parsePositiveIntId('0'), null)
  assert.equal(parsePositiveIntId('-3'), null)
  assert.equal(parsePositiveIntId('12abc'), null)
  assert.equal(parsePositiveIntId('1.5'), null)

  assert.equal(parsePositivePage(null), 1)
  assert.equal(parsePositivePage(''), 1)
  assert.equal(parsePositivePage('3'), 3)
  assert.equal(parsePositivePage('0'), null)
  assert.equal(parsePositivePage('-1'), null)
  assert.equal(parsePositivePage('abc'), null)
  assert.equal(parsePositivePage('99999'), null)

  assert.equal(escapeLikePattern('100%_geek\\test'), '100\\%\\_geek\\\\test')

  assert.equal(normalizeSiteUrl(undefined), DEFAULT_SITE_URL)
  assert.equal(normalizeSiteUrl('https://www.fronteirageek.com///'), 'https://www.fronteirageek.com')
  assert.equal(normalizeSiteUrl('javascript:alert(1)'), DEFAULT_SITE_URL)
})

test('rotas administrativas rejeitam IDs e páginas inválidas com 400 sem consultar o banco', async () => {
  let dbCalls = 0
  const dbStub = { getDb: () => { dbCalls++; return async () => [] } }
  const authStub = { authenticated: async () => ({ userId: 1, role: 'ADMIN' }) }

  const postById = loadTs('../app/api/admin/posts/[id]/route.ts', {
    '@/lib/db': dbStub,
    '@/lib/access': authStub,
    '@/lib/format': { readingTime: () => 1 },
    '@/lib/post-input': { postInput: { safeParse: () => ({ success: false }) } },
    '@/lib/content-security': { cleanContent: (v) => v },
    '@/lib/request-validation.mjs': { parsePositiveIntId },
  })
  const mediaRoute = loadTs('../app/api/admin/media/route.ts', {
    '@/lib/db': dbStub,
    '@/lib/access': authStub,
    '@vercel/blob': { del: async () => {} },
    '@/lib/request-validation.mjs': { escapeLikePattern, parsePositivePage },
  })

  const postGet = await postById.GET(new Request('http://127.0.0.1:3001/api/admin/posts/abc'), { params: Promise.resolve({ id: 'abc' }) })
  assert.equal(postGet.status, 400)
  const postDelete = await postById.DELETE(new Request('http://127.0.0.1:3001/api/admin/posts/-1', { method: 'DELETE' }), { params: Promise.resolve({ id: '-1' }) })
  assert.equal(postDelete.status, 400)
  const mediaGet = await mediaRoute.GET(new Request('http://127.0.0.1:3001/api/admin/media?page=abc'))
  assert.equal(mediaGet.status, 400)
  const mediaNeg = await mediaRoute.GET(new Request('http://127.0.0.1:3001/api/admin/media?page=0'))
  assert.equal(mediaNeg.status, 400)
  assert.equal(dbCalls, 0)

  let blobCalls = 0
  const uploadRoute = loadTs('../app/api/upload/route.ts', {
    '@/lib/db': dbStub,
    '@/lib/access': authStub,
    '@vercel/blob': { put: async () => { blobCalls++; return { url: 'https://example.com/a.png' } } },
    '@/lib/upload-security.mjs': { validateImageUpload },
  })
  const spoofedForm = new FormData()
  spoofedForm.append('file', new File([HTML_BYTES], 'fake.png', { type: 'image/png' }))
  const uploadRes = await uploadRoute.POST(new Request('http://127.0.0.1:3001/api/upload', { method: 'POST', body: spoofedForm }))
  assert.equal(uploadRes.status, 400)
  assert.equal(blobCalls, 0)
  assert.equal(dbCalls, 0)

  const categoriesRoute = loadTs('../app/api/admin/categories/route.ts', {
    '@/lib/db': dbStub,
    '@/lib/access': authStub,
    '@/lib/slugify': { slugify: (value) => value.toLowerCase().replace(/[^a-z0-9]+/g, '') },
  })
  const invalidCatJson = await categoriesRoute.POST(new Request('http://127.0.0.1:3001/api/admin/categories', { method: 'POST', body: '{invalid' }))
  assert.equal(invalidCatJson.status, 400)
  const emptySlugCat = await categoriesRoute.POST(new Request('http://127.0.0.1:3001/api/admin/categories', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ name: '!!!' }) }))
  assert.equal(emptySlugCat.status, 400)

  const profileRoute = loadTs('../app/api/admin/profile/route.ts', {
    '@/lib/db': dbStub,
    '@/lib/access': authStub,
  })
  const badAvatar = await profileRoute.PUT(new Request('http://127.0.0.1:3001/api/admin/profile', {
    method: 'PUT',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ name: 'Editor', avatar_url: 'https://not a valid url' }),
  }))
  assert.equal(badAvatar.status, 400)
  const credsAvatar = await profileRoute.PUT(new Request('http://127.0.0.1:3001/api/admin/profile', {
    method: 'PUT',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ name: 'Editor', avatar_url: 'https://user:pass@example.com/a.png' }),
  }))
  assert.equal(credsAvatar.status, 400)
  assert.equal(dbCalls, 0)
})
