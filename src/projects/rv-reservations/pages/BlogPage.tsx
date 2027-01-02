// src/projects/rv-reservations/pages/BlogPage.tsx — CMS-backed blog index & single post reader (/blog/:slug)

import { useEffect, useState, useSyncExternalStore } from 'react'
import { BUSINESS_CONFIG } from '../config/businessConfig.ts'
import { BLOG_SEED } from '../data/blogSeed.ts'
import { getApiClient } from '../services/apiFactory.ts'
import { getState, navigate, subscribe } from '../store.ts'
import type { CmsBlogPost } from '../typesBooking.ts'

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

  const activePost = route === 'blog-post' ? posts.find((p) => p.slug === rvId) : null

  if (activePost) {
    return (
      <article className="rvr-ops-panel" style={{ maxWidth: 760, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 12 }}>
        <button type="button" className="rvr-link" style={{ alignSelf: 'flex-start' }} onClick={() => navigate('blog')}>
          ← Back to All Posts
        </button>
        <span className="rvr-tow-badge" style={{ alignSelf: 'flex-start' }}>{activePost.category} · {activePost.readMinutes} min read</span>
        <h1 className="rvr-display-heading" style={{ margin: 0 }}>{activePost.title}</h1>
        <p style={{ margin: 0, color: 'var(--rvr-muted)', fontSize: '0.86rem' }}>Published {activePost.publishedAt}</p>
        <p style={{ fontSize: '1.02rem' }}>{activePost.excerpt}</p>
        {activePost.bodyParagraphs.map((para) => (
          <p key={para} style={{ color: 'var(--rvr-muted)' }}>{para}</p>
        ))}
        <div style={{ borderTop: '1px solid var(--rvr-slate-border)', paddingTop: 14, marginTop: 6 }}>
          <button type="button" className="rvr-btn-teal" onClick={() => navigate('search')}>
            Browse Available Campers →
          </button>
        </div>
      </article>
    )
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div>
        <h1 className="rvr-display-heading" style={{ margin: '0 0 6px' }}>{BUSINESS_CONFIG.brandName} Blog &amp; Guides</h1>
        <p style={{ margin: 0, color: 'var(--rvr-muted)' }}>
          {posts.length} guides covering Ocala WEC, towing checklists, Florida state parks, and snowbird tips.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 16 }}>
        {posts.map((post) => (
          <article key={post.id} className="rvr-ops-panel" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <span className="rvr-tow-badge" style={{ alignSelf: 'flex-start' }}>{post.category}</span>
            <h2 style={{ margin: 0, fontSize: '1.08rem' }}>{post.title}</h2>
            <p style={{ margin: 0, color: 'var(--rvr-muted)', fontSize: '0.88rem' }}>{post.excerpt}</p>
            <button
              type="button"
              className="rvr-link"
              style={{ alignSelf: 'flex-start', marginTop: 'auto' }}
              onClick={() => navigate('blog-post', post.slug)}
            >
              Read Guide →
            </button>
          </article>
        ))}
      </div>
    </div>
  )
}
