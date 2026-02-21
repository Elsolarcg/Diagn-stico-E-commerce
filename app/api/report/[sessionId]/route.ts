import { supabaseAdmin } from '@/lib/supabase'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(
  _req: NextRequest,
  { params }: { params: { sessionId: string } }
) {
  const { data: report } = await supabaseAdmin
    .from('reports')
    .select(
      'score_total, score_maximo, headline_resumen, dimensiones, cuellos_de_botella, plan_de_accion'
    )
    .eq('session_id', params.sessionId)
    .single()

  if (!report) {
    return NextResponse.json({ error: 'Reporte no encontrado' }, { status: 404 })
  }

  const { data: lead } = await supabaseAdmin
    .from('leads')
    .select('email')
    .eq('session_id', params.sessionId)
    .single()

  return NextResponse.json({
    report,
    email: lead?.email ?? '',
  })
}
