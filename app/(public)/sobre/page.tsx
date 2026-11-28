import Link from "next/link"
import type { Metadata } from "next"
import { ArrowRight, BookOpen, Mail, ShieldCheck, Users } from "lucide-react"
import { getDb } from "@/lib/db"
import { CONTACT_EMAIL, CONTACT_MAILTO, editorialRoleLabel, SITE_NAME } from "@/lib/site-info"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Sobre",
  description: `Conheça a missão editorial, os critérios de apuração e a equipe responsável pelo ${SITE_NAME}.`,
}

interface TeamMember {
  id: number
  name: string | null
  avatar_url: string | null
  bio: string | null
  role: string
  published_count: number
}

async function getEditorialTeam(): Promise<TeamMember[]> {
  try {
    const sql = getDb()
    const rows = await sql`
      SELECT u.id, u.name, u.avatar_url, u.bio, u.role,
             COUNT(p.id) FILTER (WHERE p.status = 'published')::int AS published_count
      FROM users u
      LEFT JOIN posts p ON p.author_id = u.id
      WHERE u.role IN ('ADMIN', 'AUTHOR')
      GROUP BY u.id
      ORDER BY published_count DESC, u.id ASC
    `
    return rows as TeamMember[]
  } catch {
    return []
  }
}

export default async function AboutPage() {
  const team = await getEditorialTeam()

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 space-y-12">
      <header className="space-y-4">
        <span className="inline-block px-3 py-1 text-xs font-bold uppercase tracking-wider bg-primary/15 text-primary rounded">
          Institucional
        </span>
        <h1 className="font-heading text-3xl sm:text-4xl lg:text-5xl font-bold text-foreground leading-tight">
          Sobre o {SITE_NAME}
        </h1>
        <p className="text-base sm:text-lg text-muted-foreground leading-relaxed">
          O {SITE_NAME} é um portal independente em português dedicado a notícias, análises e guias sobre anime,
          games, Marvel, DC, Star Wars, RPG e tecnologia. Nosso objetivo é informar com clareza, contexto e
          respeito ao leitor.
        </p>
      </header>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="rounded-lg border border-border bg-card p-5 space-y-2.5">
          <ShieldCheck className="h-5 w-5 text-primary" />
          <h2 className="font-heading text-lg font-semibold text-foreground">Autoria identificada</h2>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Cada matéria publicada traz a assinatura do responsável editorial, com perfil público e histórico das
            publicações assinadas no portal.
          </p>
        </div>

        <div className="rounded-lg border border-border bg-card p-5 space-y-2.5">
          <BookOpen className="h-5 w-5 text-primary" />
          <h2 className="font-heading text-lg font-semibold text-foreground">Fontes e checagem</h2>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Priorizamos comunicados oficiais, estúdios, editoras e veículos confiáveis, diferenciando anúncios
            confirmados de rumores ou opiniões.
          </p>
        </div>

        <div className="rounded-lg border border-border bg-card p-5 space-y-2.5">
          <Users className="h-5 w-5 text-primary" />
          <h2 className="font-heading text-lg font-semibold text-foreground">Correções abertas</h2>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Erros factuais são corrigidos com transparência assim que identificados pela equipe ou sinalizados
            pelos leitores pelo nosso canal oficial.
          </p>
        </div>
      </section>

      <section className="rounded-lg border border-border bg-card p-6 sm:p-8 space-y-4">
        <h2 className="font-heading text-2xl font-bold text-foreground flex items-center gap-2">
          <span className="w-1 h-6 bg-primary rounded-full" aria-hidden="true" />
          Linha editorial e transparência
        </h2>
        <div className="space-y-3 text-sm sm:text-base text-muted-foreground leading-relaxed">
          <p>
            Publicamos cobertura diária voltada para fãs de cultura pop e tecnologia no Brasil. Os artigos passam por
            curadoria editorial antes de serem destacados no portal e mantêm referências visíveis quando citam fontes
            externas ou anúncios oficiais.
          </p>
          <p>
            Quando utilizamos ferramentas digitais de apoio à pesquisa e organização de pauta, a responsabilidade pela
            linha editorial, moderação e correção do conteúdo publicado permanece integralmente com a equipe humana do{" "}
            {SITE_NAME}.
          </p>
        </div>
      </section>

      <section className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="font-heading text-2xl font-bold text-foreground flex items-center gap-2">
            <span className="w-1 h-6 bg-accent rounded-full" aria-hidden="true" />
            Quem escreve no {SITE_NAME}
          </h2>
          <Link
            href="/autor"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
          >
            Ver página de autores
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {team.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {team.map((member) => {
              const displayName = member.name?.trim() || "Redação Fronteira Geek"
              return (
                <Link
                  key={member.id}
                  href={`/autor/${member.id}`}
                  className="group rounded-lg border border-border bg-card p-5 flex items-start gap-4 hover:border-primary/50 transition-colors"
                >
                  {member.avatar_url ? (
                    <img
                      src={member.avatar_url}
                      alt={displayName}
                      className="h-14 w-14 rounded-full object-cover border border-border shrink-0"
                    />
                  ) : (
                    <div className="h-14 w-14 rounded-full bg-secondary border border-border flex items-center justify-center text-lg font-bold text-muted-foreground shrink-0">
                      {displayName.charAt(0).toUpperCase()}
                    </div>
                  )}
                  <div className="min-w-0 space-y-1">
                    <h3 className="font-heading text-base font-semibold text-foreground group-hover:text-primary transition-colors">
                      {displayName}
                    </h3>
                    <p className="text-xs font-medium uppercase tracking-wider text-primary">
                      {editorialRoleLabel(member.role)} · {member.published_count}{" "}
                      {member.published_count === 1 ? "matéria" : "matérias"}
                    </p>
                    <p className="text-sm text-muted-foreground line-clamp-2">
                      {member.bio?.trim() || `Integrante da equipe editorial do ${SITE_NAME}.`}
                    </p>
                  </div>
                </Link>
              )
            })}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">
            Conheça os integrantes e matérias assinadas na nossa{" "}
            <Link href="/autor" className="text-primary hover:underline">
              página de autores
            </Link>
            .
          </p>
        )}
      </section>

      <section className="rounded-lg border border-border bg-card p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="space-y-1.5">
          <h2 className="font-heading text-xl font-bold text-foreground">Fale com a redação</h2>
          <p className="text-sm text-muted-foreground">
            Dúvidas, pautas, imprensa, parcerias ou solicitações de correção editorial.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <a
            href={CONTACT_MAILTO}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors"
          >
            <Mail className="h-4 w-4" />
            {CONTACT_EMAIL}
          </a>
          <Link
            href="/contato"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md border border-border bg-secondary text-sm font-medium text-foreground hover:border-primary/50 hover:text-primary transition-colors"
          >
            Página de contato
          </Link>
        </div>
      </section>
    </div>
  )
}
