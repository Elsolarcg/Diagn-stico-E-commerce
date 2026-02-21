import { supabaseAdmin } from '@/lib/supabase'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(
  _req: NextRequest,
  { params }: { params: { sessionId: string } }
) {
  const { data } = await supabaseAdmin
    .from('diagnostic_sessions')
    .select('status')
    .eq('id', params.sessionId)
    .single()

  return NextResponse.json({
    status: data?.status ?? 'pending',
    reportAvailable: data?.status === 'completed',
  })
}
