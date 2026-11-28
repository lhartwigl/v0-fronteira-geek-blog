export const MAX_UPLOAD_BYTES = 4 * 1024 * 1024

export const ALLOWED_IMAGE_EXTENSIONS = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
  'image/avif': 'avif',
}

function ascii(bytes, start, end) {
  return String.fromCharCode(...bytes.subarray(start, end))
}

export function detectImageMime(input) {
  const bytes = input instanceof Uint8Array ? input : new Uint8Array(input)
  if (bytes.length < 12) return null

  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return 'image/jpeg'
  }

  if (
    bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47 &&
    bytes[4] === 0x0d && bytes[5] === 0x0a && bytes[6] === 0x1a && bytes[7] === 0x0a
  ) {
    return 'image/png'
  }

  const gifHeader = ascii(bytes, 0, 6)
  if (gifHeader === 'GIF87a' || gifHeader === 'GIF89a') {
    return 'image/gif'
  }

  if (ascii(bytes, 0, 4) === 'RIFF' && ascii(bytes, 8, 12) === 'WEBP') {
    return 'image/webp'
  }

  if (ascii(bytes, 4, 8) === 'ftyp') {
    const boxSize = Math.min(
      bytes.length,
      ((bytes[0] << 24) | (bytes[1] << 16) | (bytes[2] << 8) | bytes[3]) >>> 0 || bytes.length,
      64,
    )
    const majorBrand = ascii(bytes, 8, 12)
    if (majorBrand === 'avif' || majorBrand === 'avis') return 'image/avif'
    for (let offset = 16; offset + 4 <= boxSize; offset += 4) {
      const brand = ascii(bytes, offset, offset + 4)
      if (brand === 'avif' || brand === 'avis') return 'image/avif'
    }
  }

  return null
}

export function sanitizeFilename(rawName, mime) {
  const ext = ALLOWED_IMAGE_EXTENSIONS[mime] || 'bin'
  const baseName = String(rawName || '')
    .split(/[\\/]/)
    .pop()
    ?.replace(/\.[^.]+$/, '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80)

  return `${baseName || 'imagem'}.${ext}`
}

export function validateImageUpload({ name, type, size }, bytes) {
  if (!Object.hasOwn(ALLOWED_IMAGE_EXTENSIONS, type) || !Number.isSafeInteger(size) || size < 1 || size > MAX_UPLOAD_BYTES) {
    return { ok: false, error: 'Envie uma imagem JPG, PNG, WebP, GIF ou AVIF de até 4 MB.' }
  }
  const detected = detectImageMime(bytes)
  if (!detected || detected !== type) {
    return { ok: false, error: 'O conteúdo do arquivo não corresponde a uma imagem válida do tipo informado.' }
  }
  return {
    ok: true,
    mime: detected,
    filename: sanitizeFilename(name, detected),
  }
}
