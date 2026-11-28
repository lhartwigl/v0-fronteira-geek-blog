export const SITE_NAME = 'Fronteira Geek'
export const CONTACT_EMAIL = 'fronteirageek.contato.pr@gmail.com'
export const CONTACT_MAILTO = `mailto:${CONTACT_EMAIL}`

export function editorialRoleLabel(role: string | null | undefined) {
  if (role === 'ADMIN') return 'Editor-chefe'
  if (role === 'AUTHOR') return 'Autor'
  return 'Colaborador'
}

export function formatMemberSince(date: string | Date | null | undefined) {
  if (!date) return null
  const parsed = new Date(date)
  if (Number.isNaN(parsed.getTime())) return null
  return parsed.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })
}
