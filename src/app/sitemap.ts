import type { MetadataRoute } from 'next'
import { LEGAL } from '@/lib/legal'
export default function sitemap(): MetadataRoute.Sitemap {
  const base = 'https://extrator.sysresearch.com.br'; const now = new Date()
  return ['', '/login', '/legal', ...LEGAL.map((d) => `/legal/${d.slug}`)].map((p) => ({ url: base + p, lastModified: now, changeFrequency: 'weekly' as const, priority: p === '' ? 1 : 0.6 }))
}
