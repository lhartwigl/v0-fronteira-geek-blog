import Link from "next/link"
import { Mail } from "lucide-react"
import { Brand } from './brand'
import { CONTACT_EMAIL, CONTACT_MAILTO } from "@/lib/site-info"

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-card mt-16">
      <div className="mx-auto max-w-7xl px-4 py-12">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
          <div className="space-y-3">
            <Link href="/" className="flex items-center gap-2">
              <Brand />
            </Link>
            <p className="text-sm text-muted-foreground">Sua dose diária de notícias geek.</p>
            <a
              href={CONTACT_MAILTO}
              className="inline-flex items-center gap-2 text-sm font-medium text-foreground hover:text-primary transition-colors break-all"
              aria-label={`Fale conosco por e-mail: ${CONTACT_EMAIL}`}
            >
              <Mail className="h-4 w-4 text-primary shrink-0" />
              <span>{CONTACT_EMAIL}</span>
            </a>
          </div>

          <div className="flex flex-col sm:flex-row gap-8 sm:gap-12 text-sm text-muted-foreground">
            <div className="flex flex-col gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-foreground">Categorias</span>
              <div className="flex flex-wrap gap-x-5 gap-y-2">
                <Link href="/category/anime" className="hover:text-primary transition-colors">Anime</Link>
                <Link href="/category/games" className="hover:text-primary transition-colors">Games</Link>
                <Link href="/category/marvel" className="hover:text-primary transition-colors">Marvel</Link>
                <Link href="/category/tech" className="hover:text-primary transition-colors">Tecnologia</Link>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-foreground">Institucional</span>
              <div className="flex flex-wrap gap-x-5 gap-y-2">
                <Link href="/sobre" className="hover:text-primary transition-colors">Sobre</Link>
                <Link href="/autor" className="hover:text-primary transition-colors">Autores</Link>
                <Link href="/contato" className="hover:text-primary transition-colors">Contato</Link>
              </div>
            </div>
          </div>
        </div>
        <div className="mt-8 pt-8 border-t border-border text-center text-xs text-muted-foreground">
          <p>Fronteira Geek. Todos os direitos reservados.</p>
        </div>
      </div>
    </footer>
  )
}
