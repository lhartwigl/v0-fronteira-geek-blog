import Link from "next/link"
import type { Metadata } from "next"
import { Mail, MessageSquare, Newspaper, ShieldAlert } from "lucide-react"
import { CopyEmailButton } from "@/components/copy-email-button"
import { CONTACT_EMAIL, CONTACT_MAILTO, SITE_NAME } from "@/lib/site-info"

export const metadata: Metadata = {
  title: "Contato",
  description: `Entre em contato com a redação do ${SITE_NAME} para pautas, imprensa, parcerias ou correções editoriais.`,
}

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 space-y-10">
      <header className="space-y-4">
        <span className="inline-block px-3 py-1 text-xs font-bold uppercase tracking-wider bg-primary/15 text-primary rounded">
          Fale Conosco
        </span>
        <h1 className="font-heading text-3xl sm:text-4xl lg:text-5xl font-bold text-foreground leading-tight">
          Contato
        </h1>
        <p className="text-base sm:text-lg text-muted-foreground leading-relaxed">
          Fale diretamente com a equipe editorial do {SITE_NAME}. Respondemos mensagens de leitores, assessorias de
          imprensa, parcerias e solicitações de correção pelo nosso e-mail oficial.
        </p>
      </header>

      <section className="rounded-lg border border-primary/30 bg-card p-6 sm:p-8 space-y-5">
        <div className="flex items-start gap-4">
          <div className="h-12 w-12 rounded-lg bg-primary/15 text-primary flex items-center justify-center shrink-0">
            <Mail className="h-6 w-6" />
          </div>
          <div className="min-w-0 space-y-1">
            <p className="text-xs font-bold uppercase tracking-wider text-primary">E-mail oficial</p>
            <a
              href={CONTACT_MAILTO}
              className="font-heading text-xl sm:text-2xl font-bold text-foreground hover:text-primary transition-colors break-all"
            >
              {CONTACT_EMAIL}
            </a>
            <p className="text-sm text-muted-foreground">
              Canal direto com a redação e administração do {SITE_NAME}.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <a
            href={CONTACT_MAILTO}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-md bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors"
          >
            <Mail className="h-4 w-4" />
            Enviar e-mail agora
          </a>
          <CopyEmailButton email={CONTACT_EMAIL} />
        </div>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="rounded-lg border border-border bg-card p-5 space-y-2.5">
          <Newspaper className="h-5 w-5 text-primary" />
          <h2 className="font-heading text-lg font-semibold text-foreground">Pautas e imprensa</h2>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Envie releases, anúncios oficiais, convites para cobertura e sugestões de matérias para nossa redação.
          </p>
        </div>

        <div className="rounded-lg border border-border bg-card p-5 space-y-2.5">
          <ShieldAlert className="h-5 w-5 text-primary" />
          <h2 className="font-heading text-lg font-semibold text-foreground">Correções editoriais</h2>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Encontrou alguma informação desatualizada ou imprecisa? Informe o link da matéria para revisão rápida.
          </p>
        </div>

        <div className="rounded-lg border border-border bg-card p-5 space-y-2.5">
          <MessageSquare className="h-5 w-5 text-primary" />
          <h2 className="font-heading text-lg font-semibold text-foreground">Parcerias e comercial</h2>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Propostas de publicidade, ações editoriais, reviews de produtos e colaborações com criadores.
          </p>
        </div>
      </section>

      <section className="rounded-lg border border-border bg-card p-6 flex flex-wrap items-center justify-between gap-4 text-sm text-muted-foreground">
        <p>Quer conhecer melhor quem produz o conteúdo do portal?</p>
        <div className="flex flex-wrap items-center gap-4">
          <Link href="/sobre" className="text-primary font-medium hover:underline">
            Sobre o {SITE_NAME}
          </Link>
          <Link href="/autor" className="text-primary font-medium hover:underline">
            Conhecer os autores
          </Link>
        </div>
      </section>
    </div>
  )
}
