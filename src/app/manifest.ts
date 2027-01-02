import type { MetadataRoute } from 'next'
export default function manifest(): MetadataRoute.Manifest {
  return { name: 'BankFlow — Extratos bancários em Excel, CSV e OFX', short_name: 'BankFlow', description: 'Converta extratos bancários em PDF para planilhas organizadas em segundos.', start_url: '/', display: 'standalone', background_color: '#FFF6EC', theme_color: '#101010', icons: [{ src: '/icon.png', sizes: '512x512', type: 'image/png', purpose: 'any' }, { src: '/icon.png', sizes: '192x192', type: 'image/png', purpose: 'maskable' }] }
}
