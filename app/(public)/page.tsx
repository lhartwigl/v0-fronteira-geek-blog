import { getDb } from "@/lib/db"
import { HeroCarousel, type CarouselPost } from "@/components/hero-carousel"
import { PostCard } from "@/components/post-card"
import { LatestSidebar } from "@/components/latest-sidebar"
import { NewsletterForm } from "@/components/newsletter-form"

export const dynamic = "force-dynamic"

async function getPublishedPosts() {
  const sql = getDb()
  return sql`
    SELECT p.*, c.name as category_name, c.slug as category_slug,
           u.name as author_name, u.avatar_url as author_avatar
    FROM posts p
    LEFT JOIN categories c ON p.category_id = c.id
    LEFT JOIN users u ON p.author_id = u.id
    WHERE p.status = 'published'
    ORDER BY p.created_at DESC
    LIMIT 16
  `
}

function toCarouselPost(row: Record<string, unknown>): CarouselPost {
  return {
    id: Number(row.id),
    title: String(row.title || ""),
    slug: String(row.slug || ""),
    excerpt: row.excerpt ? String(row.excerpt) : null,
    hero_image_url: row.hero_image_url ? String(row.hero_image_url) : null,
    thumbnail_url: row.thumbnail_url ? String(row.thumbnail_url) : null,
    category_name: row.category_name ? String(row.category_name) : null,
    category_slug: row.category_slug ? String(row.category_slug) : null,
    reading_time: Number(row.reading_time || 1),
    created_at: row.created_at instanceof Date ? row.created_at.toISOString() : String(row.created_at || ""),
    author_name: row.author_name ? String(row.author_name) : null,
    author_avatar: row.author_avatar ? String(row.author_avatar) : null,
  }
}

export default async function HomePage() {
  const allPosts = await getPublishedPosts()
  const carouselPosts = allPosts.slice(0, 4).map((post) => toCarouselPost(post as Record<string, unknown>))
  const gridPosts = allPosts.length > 4 ? allPosts.slice(4, 16) : allPosts
  const latest = allPosts.slice(0, 8)

  const hasPosts = allPosts.length > 0

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      {!hasPosts && (
        <div className="flex flex-col items-center justify-center py-32 text-center">
          <h1 className="font-heading text-4xl font-bold text-foreground mb-4">
            Bem-vindo ao Fronteira Geek
          </h1>
          <p className="text-lg text-muted-foreground max-w-md">
            Nenhum post publicado ainda. Volte em breve para as últimas notícias geek.
          </p>
        </div>
      )}

      {hasPosts && (
        <>
          {carouselPosts.length > 0 && (
            <section className="mb-10">
              <HeroCarousel posts={carouselPosts} />
            </section>
          )}

          <div className="flex flex-col lg:flex-row gap-8">
            <div className="flex-1 min-w-0">
              {gridPosts.length > 0 && (
                <section>
                  <h2 className="font-heading text-xl font-bold text-foreground mb-6 flex items-center gap-2">
                    <span className="w-1 h-6 bg-accent rounded-full" aria-hidden="true" />
                    Posts Recentes
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                    {gridPosts.map((post: Record<string, unknown>) => (
                      <PostCard key={post.id as number} post={post as never} />
                    ))}
                  </div>
                </section>
              )}
            </div>

            <div className="lg:w-80 shrink-0 flex flex-col gap-8">
              {latest.length > 0 && <LatestSidebar posts={latest as never[]} />}
              <NewsletterForm />
            </div>
          </div>
        </>
      )}
    </div>
  )
}
