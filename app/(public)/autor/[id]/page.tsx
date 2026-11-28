import { cache } from "react"
import Link from "next/link"
import { notFound } from "next/navigation"
import type { Metadata } from "next"
import { ArrowLeft, Calendar, FileText, Mail } from "lucide-react"
import { getDb } from "@/lib/db"
import { PostCard } from "@/components/post-card"
import { parsePositiveIntId } from "@/lib/request-validation.mjs"
import { CONTACT_EMAIL, CONTACT_MAILTO, editorialRoleLabel, formatMemberSince, SITE_NAME } from "@/lib/site-info"

export const dynamic = "force-dynamic"

interface Props {
  params: Promise<{ id: string }>
}

interface AuthorProfile {
  id: number
  name: string | null
  avatar_url: string | null
  bio: string | null
  role: string
  created_at: string
  published_count: number
}

const getAuthorById = cache(async (rawId: string): Promise<AuthorProfile | null> => {
  const authorId = parsePositiveIntId(rawId)
  if (authorId === null) return null

  const sql = getDb()
  const rows = await sql`
    SELECT u.id, u.name, u.avatar_url, u.bio, u.role, u.created_at,
           COUNT(p.id) FILTER (WHERE p.status = 'published')::int AS published_count
    FROM users u
    LEFT JOIN posts p ON p.author_id = u.id
    WHERE u.id = ${authorId}
      AND (
        u.role IN ('ADMIN', 'AUTHOR')
        OR EXISTS (SELECT 1 FROM posts pub WHERE pub.author_id = u.id AND pub.status = 'published')
      )
    GROUP BY u.id
  `
  return (rows[0] as AuthorProfile | undefined) || null
})

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params
  const author = await getAuthorById(id)
  if (!author) return { title: "Autor Não Encontrado" }
  const displayName = author.name?.trim() || "Redação Fronteira Geek"
  const description =
    author.bio?.trim() ||
    `Confira a biografia e as matérias assinadas por ${displayName} no ${SITE_NAME}.`

  return {
    title: `${displayName} — Autor`,
    description,
    openGraph: {
      title: `${displayName} | ${SITE_NAME}`,
      description,
      type: "profile",
      images: author.avatar_url ? [{ url: author.avatar_url }] : [],
    },
  }
}

export default async function AuthorProfilePage({ params }: Props) {
  const { id } = await params
  const author = await getAuthorById(id)
  if (!author) notFound()

  const sql = getDb()
  const posts = await sql`
    SELECT p.*, c.name as category_name, c.slug as category_slug,
           u.name as author_name, u.avatar_url as author_avatar
    FROM posts p
    LEFT JOIN categories c ON p.category_id = c.id
    LEFT JOIN users u ON p.author_id = u.id
    WHERE p.status = 'published' AND p.author_id = ${author.id}
    ORDER BY p.created_at DESC
    LIMIT 24
  `

  const displayName = author.name?.trim() || "Redação Fronteira Geek"
  const memberSince = formatMemberSince(author.created_at)

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 space-y-10">
      <div className="flex flex-wrap items-center gap-4">
        <Link
          href="/autor"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Todos os autores
        </Link>
      </div>

      <section className="rounded-lg border border-border bg-card p-6 sm:p-8 flex flex-col sm:flex-row items-start gap-6">
        {author.avatar_url ? (
          <img
            src={author.avatar_url}
            alt={displayName}
            className="h-24 w-24 rounded-full object-cover border border-border shrink-0"
          />
        ) : (
          <div className="h-24 w-24 rounded-full bg-secondary border border-border flex items-center justify-center text-3xl font-bold text-muted-foreground shrink-0">
            {displayName.charAt(0).toUpperCase()}
          </div>
        )}

        <div className="min-w-0 flex-1 space-y-3">
          <div>
            <span className="inline-block px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider bg-primary/15 text-primary rounded mb-2">
              {editorialRoleLabel(author.role)}
            </span>
            <h1 className="font-heading text-3xl sm:text-4xl font-bold text-foreground break-words">
              {displayName}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-sm text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <FileText className="h-4 w-4 text-primary" />
              {author.published_count}{" "}
              {author.published_count === 1 ? "matéria publicada" : "matérias publicadas"}
            </span>
            {memberSince && (
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-4 w-4 text-primary" />
                Na equipe desde {memberSince}
              </span>
            )}
          </div>

          <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
            {author.bio?.trim() ||
              `${displayName} integra a redação do ${SITE_NAME}, produzindo e revisando conteúdos sobre cultura pop, games, quadrinhos, anime e tecnologia.`}
          </p>

          <div className="pt-2">
            <a
              href={CONTACT_MAILTO}
              className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"
            >
              <Mail className="h-4 w-4" />
              Contato editorial: {CONTACT_EMAIL}
            </a>
          </div>
        </div>
      </section>

      <section className="space-y-6">
        <h2 className="font-heading text-2xl font-bold text-foreground flex items-center gap-2">
          <span className="w-1 h-6 bg-accent rounded-full" aria-hidden="true" />
          Matérias assinadas por {displayName}
        </h2>

        {posts.length === 0 ? (
          <p className="text-muted-foreground py-12 text-center rounded-lg border border-border bg-card">
            Nenhuma matéria publicada por este autor ainda.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {posts.map((post: Record<string, unknown>) => (
              <PostCard key={post.id as number} post={post as never} />
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
