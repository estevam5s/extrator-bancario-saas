import { NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase'
import { exigirAdmin } from '@/lib/saas'
export const dynamic = 'force-dynamic'
export async function GET(req: Request) {
  const { erro, status } = await exigirAdmin(req)
  if (erro) return NextResponse.json({ error: erro }, { status })
  const { data } = await createAdminClient().from('feedback').select('*').order('created_at', { ascending: false }).limit(300)
  return NextResponse.json({ items: data ?? [] })
}
