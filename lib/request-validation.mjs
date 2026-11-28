export const DEFAULT_SITE_URL = 'https://www.fronteirageek.com'

export function parsePositiveIntId(value) {
  if (typeof value === 'number') {
    return Number.isSafeInteger(value) && value >= 1 ? value : null
  }
  if (typeof value !== 'string' || !/^[1-9]\d*$/.test(value.trim())) return null
  const parsed = Number(value.trim())
  return Number.isSafeInteger(parsed) && parsed >= 1 ? parsed : null
}

export function parsePositivePage(value, max = 10000) {
  if (value === null || value === undefined || value === '') return 1
  const parsed = parsePositiveIntId(value)
  return parsed !== null && parsed <= max ? parsed : null
}

export function escapeLikePattern(value) {
  return String(value).replace(/[\\%_]/g, (char) => `\\${char}`)
}

export function normalizeSiteUrl(value, fallback = DEFAULT_SITE_URL) {
  const candidate = typeof value === 'string' ? value.trim() : ''
  if (!candidate) return fallback
  try {
    const parsed = new URL(candidate)
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return fallback
    return candidate.replace(/\/+$/, '')
  } catch {
    return fallback
  }
}
