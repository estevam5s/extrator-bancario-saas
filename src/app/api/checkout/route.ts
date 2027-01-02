import { NextResponse } from "next/server"
import { createAdminClient } from "@/lib/supabase"
import { getUserFromRequest, stripeReq, siteUrl } from "@/lib/saas"
import { AVISO_PAGAMENTO, registrarAceite } from "@/lib/aceite-servidor"

export const dynamic = "force-dynamic"

export async function POST(req: Request) {
  const user = await getUserFromRequest(req)
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 })
  const { slug, cycle, aceite } = await req.json().catch(() => ({}))
  if (aceite !== true) return NextResponse.json({ error: "Aceite os termos para continuar." }, { status: 400 })
  if (!slug || slug === "inicial") return NextResponse.json({ error: "Plano inválido" }, { status: 400 })

  const db = createAdminClient()
  const { data: plan } = await db.from("app_plans").select("*").eq("slug", slug).single()
  if (!plan) return NextResponse.json({ error: "Plano não encontrado" }, { status: 400 })
  const price = cycle === "year" ? plan.stripe_price_year : plan.stripe_price_month
  if (!price) return NextResponse.json({ error: "Preço não configurado" }, { status: 400 })

  const { data: sub } = await db.from("app_subscriptions").select("stripe_customer_id,plan_slug").eq("user_id", user.id).maybeSingle()
  let customer = sub?.stripe_customer_id as string | undefined
  if (!customer) {
    const c = await stripeReq("customers", { email: user.email, metadata: { user_id: user.id } })
    customer = c.id
    await db.from("app_subscriptions").upsert({ user_id: user.id, plan_slug: sub?.plan_slug || "inicial", stripe_customer_id: customer }, { onConflict: "user_id" })
  }
  await registrarAceite(db, user, `assinatura:${slug}`)
  const session = await stripeReq("checkout/sessions", {
    "custom_text[submit][message]": AVISO_PAGAMENTO.assinatura,
    mode: "subscription", customer,
    "line_items[0][price]": price, "line_items[0][quantity]": 1,
    success_url: `${siteUrl()}/dashboard/assinatura?success=1`,
    cancel_url: `${siteUrl()}/dashboard/assinatura?canceled=1`,
    allow_promotion_codes: true,
    "subscription_data[metadata][user_id]": user.id, "subscription_data[metadata][slug]": slug, "subscription_data[metadata][app]": "bankflow",
    "metadata[user_id]": user.id, "metadata[slug]": slug, "metadata[cycle]": cycle || "month", "metadata[app]": "bankflow",
  })
  return NextResponse.json({ url: session.url })
}
