"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import Image from "next/image"
import { ChevronLeft, ChevronRight, Clock } from "lucide-react"

export interface CarouselPost {
  id: number
  title: string
  slug: string
  excerpt: string | null
  hero_image_url: string | null
  thumbnail_url: string | null
  category_name: string | null
  category_slug: string | null
  reading_time: number
  created_at: string
  author_name?: string | null
  author_avatar?: string | null
}

interface HeroCarouselProps {
  posts: CarouselPost[]
  intervalMs?: number
}

export function HeroCarousel({ posts, intervalMs = 6000 }: HeroCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0)
  const [isPaused, setIsPaused] = useState(false)
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false)
  const touchStartX = useRef<number | null>(null)

  const total = posts.length
  const currentIndex = total > 0 ? activeIndex % total : 0

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)")
    const updatePreference = () => setPrefersReducedMotion(mediaQuery.matches)
    updatePreference()
    mediaQuery.addEventListener("change", updatePreference)
    return () => mediaQuery.removeEventListener("change", updatePreference)
  }, [])

  useEffect(() => {
    if (total <= 1 || isPaused || prefersReducedMotion) return
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % total)
    }, intervalMs)
    return () => window.clearInterval(timer)
  }, [total, isPaused, prefersReducedMotion, intervalMs])

  if (total === 0) return null

  const goPrev = () => setActiveIndex((prev) => (prev - 1 + total) % total)
  const goNext = () => setActiveIndex((prev) => (prev + 1) % total)

  const handleKeyDown = (event: React.KeyboardEvent<HTMLElement>) => {
    if (total <= 1) return
    if (event.key === "ArrowLeft") {
      event.preventDefault()
      goPrev()
    } else if (event.key === "ArrowRight") {
      event.preventDefault()
      goNext()
    }
  }

  const handleTouchStart = (event: React.TouchEvent<HTMLElement>) => {
    touchStartX.current = event.touches[0]?.clientX ?? null
  }

  const handleTouchEnd = (event: React.TouchEvent<HTMLElement>) => {
    if (total <= 1 || touchStartX.current === null) return
    const endX = event.changedTouches[0]?.clientX
    if (typeof endX !== "number") return
    const delta = touchStartX.current - endX
    touchStartX.current = null
    if (Math.abs(delta) < 40) return
    if (delta > 0) goNext()
    else goPrev()
  }

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label="Últimas notícias em destaque"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocus={() => setIsPaused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setIsPaused(false)
        }
      }}
      onKeyDown={handleKeyDown}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="relative w-full min-w-0 rounded-lg overflow-hidden border border-border/60 bg-card min-h-[380px] sm:min-h-[420px] md:aspect-[21/9] md:min-h-[360px]"
    >
      {posts.map((post, index) => {
        const isActive = index === currentIndex
        const imageUrl = post.hero_image_url || post.thumbnail_url

        return (
          <div
            key={post.id}
            role="group"
            aria-roledescription="slide"
            aria-label={`${index + 1} de ${total}`}
            aria-hidden={!isActive}
            className={`absolute inset-0 transition-opacity duration-700 ease-in-out ${
              isActive ? "opacity-100 z-10" : "opacity-0 z-0 pointer-events-none"
            }`}
          >
            <Link
              href={`/post/${post.slug}`}
              tabIndex={isActive ? 0 : -1}
              className="group block relative h-full w-full"
            >
              {imageUrl ? (
                <Image
                  src={imageUrl}
                  alt={post.title}
                  fill
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                  priority={index === 0}
                  sizes="(max-width: 1280px) 100vw, 1280px"
                />
              ) : (
                <div className="absolute inset-0 bg-secondary flex items-center justify-center">
                  <span className="text-5xl font-heading font-bold text-muted-foreground/30">FG</span>
                </div>
              )}

              <div className="absolute inset-0 bg-gradient-to-t from-background via-background/70 to-background/10" />

              <div className="absolute inset-x-0 bottom-0 p-5 pb-16 sm:p-8 sm:pb-20 md:p-10 md:pb-20">
                <div className="flex flex-wrap items-center gap-2 mb-3">
                  {post.category_name && (
                    <span className="inline-block px-3 py-1 text-xs font-bold uppercase tracking-wider bg-primary text-primary-foreground rounded">
                      {post.category_name}
                    </span>
                  )}
                  <span className="inline-block px-2.5 py-1 text-xs font-medium bg-background/70 text-foreground/90 rounded backdrop-blur-sm border border-border/60">
                    Últimas notícias
                  </span>
                </div>

                <h2 className="font-heading text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-foreground leading-tight text-balance break-words line-clamp-3 max-w-3xl group-hover:text-primary transition-colors">
                  {post.title}
                </h2>

                {post.excerpt && (
                  <p className="mt-3 text-sm md:text-base text-muted-foreground line-clamp-2 max-w-2xl">
                    {post.excerpt}
                  </p>
                )}

                <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 text-xs text-muted-foreground">
                  {post.author_name && (
                    <span className="flex items-center gap-2">
                      {post.author_avatar ? (
                        <img
                          src={post.author_avatar}
                          alt={post.author_name}
                          className="h-5 w-5 rounded-full object-cover"
                        />
                      ) : (
                        <span className="h-5 w-5 rounded-full bg-secondary flex items-center justify-center text-[10px] font-bold text-muted-foreground">
                          {post.author_name.charAt(0).toUpperCase()}
                        </span>
                      )}
                      <span className="text-foreground font-medium">{post.author_name}</span>
                    </span>
                  )}
                  <span className="flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {post.reading_time} min de leitura
                  </span>
                </div>
              </div>
            </Link>
          </div>
        )
      })}

      {total > 1 && (
        <div className="absolute inset-x-0 bottom-0 z-20 flex items-center justify-between gap-4 px-5 py-2 sm:px-8 md:px-10 md:py-4 pointer-events-none">
          <div className="flex items-center gap-2 pointer-events-auto" role="tablist" aria-label="Selecionar notícia">
            {posts.map((post, index) => {
              const isActive = index === currentIndex
              return (
                <button
                  key={post.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-label={`Ir para notícia ${index + 1}: ${post.title}`}
                  onClick={() => setActiveIndex(index)}
                  className="group flex items-center justify-center py-2 px-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded"
                >
                  <span
                    className={`block h-1.5 rounded-full transition-all duration-300 ${
                      isActive
                        ? "w-8 sm:w-10 bg-primary"
                        : "w-4 sm:w-5 bg-foreground/30 group-hover:bg-foreground/60"
                    }`}
                  />
                </button>
              )
            })}
            <span className="ml-2 text-xs font-medium text-muted-foreground tabular-nums" aria-live="polite">
              {currentIndex + 1} / {total}
            </span>
          </div>

          <div className="flex items-center gap-2 pointer-events-auto">
            <button
              type="button"
              onClick={goPrev}
              aria-label="Notícia anterior"
              className="inline-flex items-center justify-center h-9 w-9 sm:h-10 sm:w-10 rounded-full bg-background/75 hover:bg-background text-foreground border border-border/80 backdrop-blur-sm transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <ChevronLeft className="h-4 w-4 sm:h-5 sm:w-5" />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="Próxima notícia"
              className="inline-flex items-center justify-center h-9 w-9 sm:h-10 sm:w-10 rounded-full bg-background/75 hover:bg-background text-foreground border border-border/80 backdrop-blur-sm transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <ChevronRight className="h-4 w-4 sm:h-5 sm:w-5" />
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
