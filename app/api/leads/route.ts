import { supabaseAdmin } from '@/lib/supabase'
import { NextRequest, NextResponse } from 'next/server'

export async function POST(req: NextRequest) {
  const { email } = await req.json()

  if (!email || !email.includes('@') || !email.includes('.')) {
    return NextResponse.json({ error: 'Email inválido' }, { status: 400 })
  }

  // Check if lead already exists — resume their session
  const { data: existingLead } = await supabaseAdmin
    .from('leads')
    .select('session_id')
    .eq('email', email)
    .single()

  if (existingLead?.session_id) {
    return NextResponse.json({ sessionId: existingLead.session_id, isNew: false })
  }

  // Create new diagnostic session
  const { data: session, error: sessionError } = await supabaseAdmin
    .from('diagnostic_sessions')
    .insert({})
    .select('id')
    .single()

  if (sessionError || !session) {
    return NextResponse.json({ error: 'Error interno' }, { status: 500 })
  }

  // Create lead linked to session
  await supabaseAdmin
    .from('leads')
    .insert({ email, session_id: session.id })

  return NextResponse.json({ sessionId: session.id, isNew: true })
}
