'use client'

import { useState, useEffect, useRef } from 'react'
import { useParams } from 'next/navigation'
import Script from 'next/script'

type Dimension = {
  nombre: string
  score: number
  hallazgo_positivo: string
  hallazgo_negativo: string
}

type Bottleneck = {
  titulo: string
  explicacion: string
}

type ActionItem = {
  prioridad: number
  nombre: string
  que_hacer: string
  por_que: string
  resultado_esperado: string
}

type Report = {
  score_total: number
  score_maximo: number
  headline_resumen: string
  dimensiones: Dimension[]
  cuellos_de_botella: Bottleneck[]
  plan_de_accion: ActionItem[]
}

const LOADING_MESSAGES = [
  'Capturando las páginas de tu tienda...',
  'Evaluando tu estrategia visual y de producto...',
  'Identificando los puntos de fuga en tus conversiones...',
  'Generando tu diagnóstico personalizado...',
  'Casi listo — preparando tu informe...',
]

function getScoreColor(score: number) {
  if (score <= 15) return '#EF4444'
  if (score <= 25) return '#F59E0B'
  if (score <= 33) return '#10B981'
  return '#22C55E'
}

function getScoreBadge(score: number) {
  if (score <= 15) return { label: 'Crítico', dotClass: 'bg-red-500' }
  if (score <= 25) return { label: 'En desarrollo', dotClass: 'bg-amber-500' }
  if (score <= 33) return { label: 'Sólido', dotClass: 'bg-emerald-500' }
  return { label: 'Optimizado', dotClass: 'bg-green-400' }
}

function getDimBarClass(score: number) {
  if (score <= 1) return 'bg-red-500'
  if (score <= 2) return 'bg-amber-500'
  if (score <= 3) return 'bg-amber-400'
  if (score <= 4) return 'bg-emerald-500'
  return 'bg-green-400'
}

function ScoreGauge({ score, maxScore }: { score: number; maxScore: number }) {
  const percentage = (score / maxScore) * 100
  const circumference = 2 * Math.PI * 45
  const strokeDashoffset = circumference - (percentage / 100) * circumference
  const color = getScoreColor(score)

  return (
    <svg width="120" height="120" viewBox="0 0 100 100">
      <circle cx="50" cy="50" r="45" fill="none" stroke="#27272a" strokeWidth="8" />
      <circle
        cx="50" cy="50" r="45"
        fill="none" stroke={color} strokeWidth="8"
        strokeDasharray={circumference}
        strokeDashoffset={strokeDashoffset}
        transform="rotate(-90 50 50)"
        strokeLinecap="round"
      />
      <text x="50" y="44" textAnchor="middle" fill="white" fontSize="18" fontWeight="bold">
        {score}
      </text>
      <text x="50" y="60" textAnchor="middle" fill="#a1a1aa" fontSize="11">
        /{maxScore}
      </text>
    </svg>
  )
}

export default function ReportePage() {
  const params = useParams()
  const sessionId = params.sessionId as string

  const [pageStatus, setPageStatus] = useState<'loading' | 'completed' | 'failed'>('loading')
  const [report, setReport] = useState<Report | null>(null)
  const [leadEmail, setLeadEmail] = useState('')
  const [currentMessage, setCurrentMessage] = useState(LOADING_MESSAGES[0])
  const [showTidycal, setShowTidycal] = useState(false)

  const pollTimerRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const msgTimerRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const stopTimers = () => {
    if (pollTimerRef.current) clearInterval(pollTimerRef.current)
    if (msgTimerRef.current) clearInterval(msgTimerRef.current)
  }

  const fetchReport = async () => {
    try {
      const res = await fetch(`/ecom/api/report/${sessionId}`)
      const data = await res.json()
      if (data.report) {
        setReport(data.report)
        setLeadEmail(data.email ?? '')
        setPageStatus('completed')
      } else {
        setPageStatus('failed')
      }
    } catch {
      setPageStatus('failed')
    }
  }

  useEffect(() => {
    let msgIndex = 0

    msgTimerRef.current = setInterval(() => {
      msgIndex = (msgIndex + 1) % LOADING_MESSAGES.length
      setCurrentMessage(LOADING_MESSAGES[msgIndex])
    }, 4000)

    const poll = async () => {
      try {
        const res = await fetch(`/ecom/api/session-status/${sessionId}`)
        const data = await res.json()
        if (data.status === 'completed') {
          stopTimers()
          fetchReport()
        } else if (data.status === 'failed') {
          stopTimers()
          setPageStatus('failed')
        }
      } catch {
        // keep polling on network errors
      }
    }

    // Immediate first check, then every 5 seconds
    poll()
    pollTimerRef.current = setInterval(poll, 5000)

    return () => stopTimers()
  }, [sessionId]) // eslint-disable-line react-hooks/exhaustive-deps

  const handleShowCalendar = () => {
    setShowTidycal(true)
    setTimeout(() => {
      document.getElementById('tidycal-section')?.scrollIntoView({ behavior: 'smooth' })
    }, 100)
  }

  // Loading state
  if (pageStatus === 'loading') {
    return (
      <main className="min-h-screen flex flex-col items-center justify-center px-6 text-center">
        <svg className="animate-spin h-10 w-10 text-orange-500 mb-8" viewBox="0 0 24 24" fill="none">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
        </svg>
        <h1 className="text-2xl font-bold text-white mb-3">Analizando tu tienda...</h1>
        <p className="text-zinc-400 text-sm mb-2">{currentMessage}</p>
        <p className="text-zinc-600 text-xs mb-1">Esto toma entre 2 y 5 minutos</p>
        <p className="text-zinc-600 text-xs">
          También te avisaremos por email — puedes cerrar esta pestaña.
        </p>
      </main>
    )
  }

  // Error state
  if (pageStatus === 'failed' || !report) {
    return (
      <main className="min-h-screen flex flex-col items-center justify-center px-6 text-center max-w-md mx-auto">
        <p className="text-5xl mb-6">⚠</p>
        <h1 className="text-2xl font-bold text-white mb-4">
          Algo salió mal con el análisis de tu tienda
        </h1>
        <p className="text-zinc-400 text-sm mb-8 leading-relaxed">
          Tuvimos un problema técnico procesando tu diagnóstico. Ya estamos al tanto y vamos a revisarlo.
        </p>
        <div className="flex flex-col gap-3 w-full">
          <a
            href="https://wa.me/573XXXXXXXXX"
            target="_blank"
            rel="noopener noreferrer"
            className="bg-orange-500 hover:bg-orange-400 text-white font-semibold py-3.5 rounded-xl
                       transition-colors text-sm text-center"
          >
            Escríbenos por WhatsApp →
          </a>
          <a
            href="mailto:diagnostico@elsolaragencia.co"
            className="text-zinc-500 hover:text-zinc-300 text-sm transition-colors"
          >
            diagnostico@elsolaragencia.co
          </a>
        </div>
      </main>
    )
  }

  const badge = getScoreBadge(report.score_total)

  return (
    <>
      <main className="min-h-screen pb-24 md:pb-0">
        {/* Nav */}
        <nav className="px-6 py-5 flex items-center border-b border-zinc-900">
          <span className="font-semibold text-sm tracking-wide text-zinc-300">
            EL SOLAR <span className="text-zinc-600">·</span> CREATIVE GROUP
          </span>
        </nav>

        <div className="max-w-2xl mx-auto px-6 py-12">

          {/* Header */}
          <div className="text-center mb-12">
            <p className="text-xs text-zinc-500 mb-6">
              Diagnóstico realizado el{' '}
              {new Date().toLocaleDateString('es-CO', {
                day: 'numeric',
                month: 'long',
                year: 'numeric',
              })}
            </p>

            <div className="flex flex-col items-center gap-4 mb-6">
              <ScoreGauge score={report.score_total} maxScore={report.score_maximo} />
              <div className="flex items-center gap-2">
                <span className={`w-2 h-2 rounded-full ${badge.dotClass}`} />
                <span className="text-sm font-medium text-zinc-300">{badge.label}</span>
              </div>
            </div>

            <blockquote className="text-xl md:text-2xl font-bold text-white leading-snug max-w-lg mx-auto">
              "{report.headline_resumen}"
            </blockquote>
          </div>

          {/* Section 1: Diagnostic (visible) */}
          <section className="mb-12">
            <p className="text-xs font-semibold text-zinc-500 tracking-widest uppercase mb-6">
              Lo que encontramos en tu tienda
            </p>

            {/* Dimension cards */}
            <div className="flex flex-col gap-3 mb-10">
              {report.dimensiones.map((dim) => (
                <div key={dim.nombre} className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-4">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm font-medium text-zinc-300">{dim.nombre}</span>
                    <span className="text-sm font-bold text-white tabular-nums">{dim.score}/5</span>
                  </div>
                  <div className="w-full bg-zinc-800 rounded-full h-1.5 mb-3">
                    <div
                      className={`h-1.5 rounded-full ${getDimBarClass(dim.score)}`}
                      style={{ width: `${(dim.score / 5) * 100}%` }}
                    />
                  </div>
                  <p className="text-sm text-zinc-400 leading-relaxed">{dim.hallazgo_negativo}</p>
                </div>
              ))}
            </div>

            {/* Bottlenecks */}
            <div>
              <h3 className="text-lg font-bold text-white mb-5">
                Los 3 cuellos de botella que están limitando tus conversiones
              </h3>
              <div className="flex flex-col gap-4">
                {report.cuellos_de_botella.map((cuello, i) => (
                  <div key={i} className="border-l-4 border-red-500 pl-5 py-1">
                    <p className="font-semibold text-white mb-1.5 text-sm">⚠ {cuello.titulo}</p>
                    <p className="text-sm text-zinc-400 leading-relaxed">{cuello.explicacion}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Section 2: Action plan (locked) */}
          <section className="relative">
            <p className="text-xs font-semibold text-zinc-500 tracking-widest uppercase mb-6">
              Tu plan de acción estratégico
            </p>

            {/* Blurred content — only for visual bulk */}
            <div className="blur-sm pointer-events-none select-none opacity-40" aria-hidden="true">
              {report.plan_de_accion.map((item) => (
                <div key={item.prioridad} className="border border-zinc-800 rounded-xl p-5 mb-4">
                  <span className="text-xs text-orange-500 font-semibold tracking-wide">
                    PRIORIDAD {item.prioridad}
                  </span>
                  <h4 className="font-semibold text-white mt-1 mb-2 text-sm">{item.nombre}</h4>
                  <p className="text-sm text-zinc-400 leading-relaxed">{item.que_hacer}</p>
                  <p className="text-xs text-zinc-500 mt-2">{item.resultado_esperado}</p>
                </div>
              ))}
            </div>

            {/* CTA overlay */}
            <div
              className="absolute inset-0 flex flex-col items-center justify-center
                         bg-zinc-950/85 backdrop-blur-sm rounded-2xl p-8 text-center"
            >
              <h3 className="text-xl font-bold text-white mb-3">
                Tu plan estratégico personalizado está listo
              </h3>
              <p className="text-zinc-400 text-sm mb-5 max-w-sm leading-relaxed">
                Incluye las prioridades de implementación ordenadas por impacto, la hoja de ruta
                paso a paso y los cambios específicos a hacer en tu tienda según lo que encontramos.
              </p>

              <div className="bg-zinc-800/60 border border-zinc-700/50 rounded-xl p-4 mb-6 text-left w-full max-w-sm">
                <p className="text-xs font-semibold text-amber-500 mb-1.5 tracking-wide">
                  BONUS EN TU SESIÓN
                </p>
                <p className="text-sm text-zinc-300 leading-relaxed">
                  También analizamos en vivo tu estrategia publicitaria en Meta Ads — te decimos
                  exactamente qué está funcionando, qué no, y qué haríamos diferente.
                </p>
              </div>

              <button
                onClick={handleShowCalendar}
                className="bg-white text-black font-semibold px-8 py-4 rounded-xl
                           text-base hover:bg-zinc-100 transition-colors w-full max-w-sm"
              >
                Agenda tu sesión de estrategia gratuita →
              </button>
              <p className="text-xs text-zinc-500 mt-3">
                45 minutos · Sin costo · Vamos con el análisis completo listo
              </p>
            </div>
          </section>

          {/* Tidycal embed (revealed on CTA click) */}
          {showTidycal && (
            <div id="tidycal-section" className="mt-16 pt-8 border-t border-zinc-900">
              <h3 className="text-xl font-semibold text-center mb-2">
                Elige el horario que mejor te quede
              </h3>
              <p className="text-zinc-400 text-sm text-center mb-8 leading-relaxed">
                En esta sesión te presentamos tu plan de acción completo y el análisis de tu
                estrategia en Meta. 45 minutos. Sin rodeos.
              </p>
              <div
                className="tidycal-embed"
                data-path="elsolar/sesion-de-estrategia-creativa-para-tu-negocio"
                data-email={leadEmail}
              />
              <Script src="https://tidycal.com/js/embed.js" strategy="lazyOnload" />
            </div>
          )}

        </div>
      </main>

      {/* Sticky CTA — mobile */}
      {!showTidycal && (
        <div className="fixed bottom-0 left-0 right-0 p-4 bg-zinc-950/95 backdrop-blur-sm
                        border-t border-zinc-800 z-50 md:hidden">
          <button
            onClick={handleShowCalendar}
            className="w-full bg-white text-black font-semibold py-4 rounded-xl text-sm"
          >
            Agenda tu sesión gratuita →
          </button>
        </div>
      )}

      {/* Sticky CTA — desktop */}
      {!showTidycal && (
        <div className="fixed bottom-8 right-8 hidden md:block z-50">
          <button
            onClick={handleShowCalendar}
            className="bg-white text-black font-semibold px-6 py-3 rounded-full
                       shadow-2xl hover:bg-zinc-100 transition-colors text-sm"
          >
            Ver mi plan de acción →
          </button>
        </div>
      )}
    </>
  )
}
