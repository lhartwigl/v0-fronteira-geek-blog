import Link from "next/link"
import type { Metadata } from "next"
import { ArrowRight, Calendar, FileText, Mail } from "lucide-react"
import { getDb } from "@/lib/db"
import { CONTACT_EMAIL, CONTACT_MAILTO, editorialRoleLabel, formatMemberSince, SITE_NAME } from "@/lib/site-info"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Autores",
  description: `Conheça os editores e autores responsáveis pelas matérias publicadas no ${SITE_NAME}.`,
}

interface AuthorSummary {
  id: number
  name: string | null
  avatar_url: string | null
  bio: string | null
  role: string
  created_at: string
  published_count: number
}

async function getAuthors(): Promise<AuthorSummary[]> {
  const sql = getDb()
  const rows = await sql`
    SELECT u.id, u.name, u.avatar_url, u.bio, u.role, u.created_at,
           COUNT(p.id) FILTER (WHERE p.status = 'published')::int AS published_count
    FROM users u
    LEFT JOIN posts p ON p.author_id = u.id
    WHERE u.role IN ('ADMIN', 'AUTHOR')
       OR EXISTS (SELECT 1 FROM posts pub WHERE pub.author_id = u.id AND pub.status = 'published')
    GROUP BY u.id
    ORDER BY published_count DESC, u.id ASC
  `
  return rows as AuthorSummary[]
}

export default async function AuthorsPage() {
  const authors = await getAuthors()

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 space-y-10">
      <header className="space-y-4 max-w-3xl">
        <span className="inline-block px-3 py-1 text-xs font-bold uppercase tracking-wider bg-primary/15 text-primary rounded">
          Redação
        </span>
        <h1 className="font-heading text-3xl sm:text-4xl lg:text-5xl font-bold text-foreground leading-tight">
          Autores e Equipe Editorial
        </h1>
        <p className="text-base sm:text-lg text-muted-foreground leading-relaxed">
          Todas as matérias do {SITE_NAME} são vinculadas a perfis reais da nossa redação. Clique em um autor para
          conhecer sua biografia e acessar todas as publicações assinadas.
        </p>
      </header>

      {authors.length === 0 ? (
        <div className="rounded-lg border border-border bg-card p-8 text-center text-muted-foreground">
          Nenhum perfil editorial publicado ainda.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {authors.map((author) => {
            const displayName = author.name?.trim() || "Redação Fronteira Geek"
            const memberSince = formatMemberSince(author.created_at)

            return (
              <article
                key={author.id}
                className="rounded-lg border border-border bg-card p-6 flex flex-col gap-5 hover:border-primary/40 transition-colors"
              >
                <div className="flex items-start gap-4">
                  {author.avatar_url ? (
                    <img
                      src={author.avatar_url}
                      alt={displayName}
                      className="h-16 w-16 rounded-full object-cover border border-border shrink-0"
                    />
                  ) : (
                    <div className="h-16 w-16 rounded-full bg-secondary border border-border flex items-center justify-center text-xl font-bold text-muted-foreground shrink-0">
                      {displayName.charAt(0).toUpperCase()}
                    </div>
                  )}
                  <div className="min-w-0 space-y-1">
                    <h2 className="font-heading text-xl font-bold text-foreground break-words">
                      <Link href={`/autor/${author.id}`} className="hover:text-primary transition-colors">
                        {displayName}
                      </Link>
                    </h2>
                    <p className="text-xs font-bold uppercase tracking-wider text-primary">
                      {editorialRoleLabel(author.role)}
                    </p>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground pt-1">
                      <span className="inline-flex items-center gap-1">
                        <FileText className="h-3.5 w-3.5" />
                        {author.published_count}{" "}
                        {author.published_count === 1 ? "matéria publicada" : "matérias publicadas"}
                      </span>
                      {memberSince && (
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5" />
                          Na equipe desde {memberSince}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <p className="text-sm text-muted-foreground leading-relaxed flex-1">
                  {author.bio?.trim() ||
                    `${displayName} integra a redação do ${SITE_NAME}, cobrindo novidades de cultura pop, games, quadrinhos, anime e tecnologia.`}
                </p>

                <div className="pt-3 border-t border-border flex items-center justify-between gap-4">
                  <Link
                    href={`/autor/${author.id}`}
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
                  >
                    Ver perfil e matérias
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </article>
            )
          })}
        </div>
      )}

      <section className="rounded-lg border border-border bg-card p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <p className="text-sm text-muted-foreground">
          Quer falar diretamente com a equipe editorial ou sugerir uma pauta?
        </p>
        <a
          href={CONTACT_MAILTO}
          className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline shrink-0"
        >
          <Mail className="h-4 w-4" />
          {CONTACT_EMAIL}
        </a>
      </section>
    </div>
  )
}
