import { supabaseAdmin } from '@/lib/supabase'
import { NextRequest, NextResponse } from 'next/server'

export async function POST(req: NextRequest) {
  const body = await req.json()
  const {
    sessionId,
    ecommerceUrl,
    instagramUser,
    yearsActive,
    teamSize,
    mainObstacle,
    goal6Months,
  } = body

  if (!sessionId || !ecommerceUrl) {
    return NextResponse.json({ error: 'Datos incompletos' }, { status: 400 })
  }

  // Save form answers and update status to processing
  await supabaseAdmin
    .from('diagnostic_sessions')
    .update({
      ecommerce_url: ecommerceUrl,
      instagram_user: instagramUser,
      years_active: yearsActive,
      team_size: teamSize,
      main_obstacle: mainObstacle,
      goal_6_months: goal6Months,
      status: 'processing',
    })
    .eq('id', sessionId)

  // Get lead email for n8n
  const { data: lead } = await supabaseAdmin
    .from('leads')
    .select('email')
    .eq('session_id', sessionId)
    .single()

  // Trigger n8n webhook — fire and forget (avoids Vercel timeout)
  if (process.env.N8N_WEBHOOK_URL) {
    fetch(process.env.N8N_WEBHOOK_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-webhook-secret': process.env.N8N_WEBHOOK_SECRET ?? '',
      },
      body: JSON.stringify({
        sessionId,
        email: lead?.email,
        ecommerceUrl,
        formAnswers: { instagramUser, yearsActive, teamSize, mainObstacle, goal6Months },
      }),
    }).catch(() => {
      // n8n handles retries — silent failure here is intentional
    })
  }

  return NextResponse.json({ success: true })
}
