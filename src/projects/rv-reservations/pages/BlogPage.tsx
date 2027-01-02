// src/projects/rv-reservations/pages/BlogPage.tsx — Photo-led CMS blog index & article reader (/blog/:slug)

import { useEffect, useState, useSyncExternalStore } from 'react'
import { BUSINESS_CONFIG } from '../config/businessConfig.ts'
import { BLOG_SEED } from '../data/blogSeed.ts'
import { SITE_PHOTOS } from '../data/photoBank.ts'
import { getApiClient } from '../services/apiFactory.ts'
import { getState, navigate, subscribe } from '../store.ts'
import type { CmsBlogPost } from '../typesBooking.ts'

const BLOG_PHOTOS = [
  SITE_PHOTOS.storyPondCamp,
  SITE_PHOTOS.storyFleetLawn,
  SITE_PHOTOS.storyWaterfront,
  SITE_PHOTOS.storyJeepOak,
  SITE_PHOTOS.storyPalmHideaway,
  SITE_PHOTOS.storyCampfire,
  SITE_PHOTOS.storyEveningRow,
  SITE_PHOTOS.storyOutdoorKitchen,
  SITE_PHOTOS.interiorLiving,
  SITE_PHOTOS.storyTwilightColeman,
]

export function BlogPage() {
  const { route, rvId } = useSyncExternalStore(subscribe, getState, getState)
  const [posts, setPosts] = useState<CmsBlogPost[]>(BLOG_SEED)

  useEffect(() => {
    let active = true
    void getApiClient().listBlog().then((list) => {
      if (active) setPosts(list)
    })
    return () => { active = false }
  }, [])

  const activeIdx = route === 'blog-post' ? posts.findIndex((p) => p.slug === rvId) : -1
  const activePost = activeIdx >= 0 ? posts[activeIdx] : null

  if (activePost) {
    const heroPhoto = BLOG_PHOTOS[activeIdx % BLOG_PHOTOS.length] ?? SITE_PHOTOS.storyFleetLawn
    return (
      <article className="rvr-ops-panel" style={{ background: 'var(--rvr-ivory)', maxWidth: 780, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 14 }}>
        <button type="button" className="rvr-link" style={{ alignSelf: 'flex-start' }} onClick={() => navigate('blog')}>
          ← Back to All Posts
        </button>
        <div className="rvr-card-media-16x10" style={{ borderRadius: 12 }}>
          <img src={heroPhoto} alt={activePost.title} />
        </div>
        <span className="rvr-tow-badge" style={{ alignSelf: 'flex-start' }}>{activePost.category} · {activePost.readMinutes} min read</span>
        <h1 className="rvr-display-heading" style={{ margin: 0 }}>{activePost.title}</h1>
        <p style={{ margin: 0, color: 'var(--rvr-muted)', fontSize: '0.86rem' }}>Published {activePost.publishedAt}</p>
        <p style={{ fontSize: '1.04rem', lineHeight: 1.65 }}>{activePost.excerpt}</p>
        {activePost.bodyParagraphs.map((para) => (
          <p key={para} style={{ color: 'var(--rvr-muted)', lineHeight: 1.65 }}>{para}</p>
        ))}
        <div style={{ borderTop: '1px solid var(--rvr-cedar-border)', paddingTop: 14, marginTop: 6 }}>
          <button type="button" className="rvr-btn-teal" onClick={() => navigate('search')}>
            Browse Available Campers →
          </button>
        </div>
      </article>
    )
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <section className="rvr-photo-banner">
        <img src={SITE_PHOTOS.storyPalmHideaway} alt="Palm-shaded Florida campsite with trailer and tent" />
        <div className="rvr-photo-banner-scrim" aria-hidden="true" />
        <div className="rvr-photo-banner-body">
          <p className="rvr-eyebrow" style={{ color: '#f8d8b2' }}>Trip Guides</p>
          <h1 className="rvr-display-heading" style={{ color: '#fffdf9', margin: '0 0 8px' }}>
            {BUSINESS_CONFIG.brandName} Blog
          </h1>
          <p style={{ margin: 0, color: '#ede5d8' }}>
            {posts.length} guides covering Ocala WEC, towing checklists, Florida state parks, and snowbird stays.
          </p>
        </div>
      </section>

      <div className="rvr-photo-trio">
        {posts.map((post, i) => (
          <article key={post.id} className="rvr-story-card">
            <div className="rvr-card-media-16x10">
              <img src={BLOG_PHOTOS[i % BLOG_PHOTOS.length] ?? SITE_PHOTOS.storyPondCamp} alt={post.title} loading="lazy" />
              <div className="rvr-media-scrim">
                <span>{post.category}</span>
              </div>
            </div>
            <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 8, flex: 1 }}>
              <h2 className="rvr-display-heading" style={{ margin: 0, fontSize: '1.12rem' }}>{post.title}</h2>
              <p style={{ margin: 0, color: 'var(--rvr-muted)', fontSize: '0.88rem', lineHeight: 1.55 }}>{post.excerpt}</p>
              <button
                type="button"
                className="rvr-link"
                style={{ alignSelf: 'flex-start', marginTop: 'auto' }}
                onClick={() => navigate('blog-post', post.slug)}
              >
                Read Guide →
              </button>
            </div>
          </article>
        ))}
      </div>
    </div>
  )
}
