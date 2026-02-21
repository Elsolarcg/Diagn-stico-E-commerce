'use client'

import { useState, FormEvent } from 'react'
import { useRouter } from 'next/navigation'

export default function LandingPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError('')

    if (!email || !email.includes('@') || !email.includes('.')) {
      setError('Ingresa un email válido')
      return
    }

    setLoading(true)

    try {
      const res = await fetch('/ecom/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      })

      const data = await res.json()

      if (data.sessionId) {
        router.push(`/diagnostico/${data.sessionId}`)
      } else {
        setError('Algo salió mal. Intenta de nuevo.')
        setLoading(false)
      }
    } catch {
      setError('Error de conexión. Intenta de nuevo.')
      setLoading(false)
    }
  }

  return (
    <main className="min-h-screen flex flex-col">
      {/* Nav */}
      <nav className="px-6 py-5 flex items-center justify-between border-b border-zinc-900">
        <span className="font-semibold text-sm tracking-wide text-zinc-300">
          EL SOLAR <span className="text-zinc-600">·</span> CREATIVE GROUP
        </span>
      </nav>

      {/* Hero */}
      <section className="flex-1 flex flex-col items-center justify-center px-6 py-20 text-center max-w-2xl mx-auto w-full">
        {/* Badge */}
        <div className="inline-flex items-center gap-2 bg-zinc-900 border border-zinc-800 rounded-full px-4 py-1.5 text-xs text-zinc-400 mb-8">
          <span className="w-1.5 h-1.5 rounded-full bg-orange-500 animate-pulse" />
          Diagnóstico gratuito · Solo IA · 5 minutos
        </div>

        {/* Headline */}
        <h1 className="text-4xl md:text-5xl font-bold leading-tight mb-5 tracking-tight">
          ¿Tu e-commerce tiene tráfico
          <br className="hidden md:block" />
          <span className="text-orange-500"> pero no convierte?</span>
        </h1>

        {/* Subheadline */}
        <p className="text-lg text-zinc-400 mb-10 max-w-lg leading-relaxed">
          Analizamos tu tienda con IA y te entregamos un diagnóstico personalizado
          con los puntos de fuga exactos de tu estrategia creativa.
        </p>

        {/* Form */}
        <form onSubmit={handleSubmit} className="w-full max-w-md">
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="tu@email.com"
              className="flex-1 bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3.5
                         text-white placeholder-zinc-600 focus:outline-none focus:border-orange-500
                         transition-colors text-sm"
              disabled={loading}
            />
            <button
              type="submit"
              disabled={loading}
              className="bg-orange-500 hover:bg-orange-400 disabled:opacity-60 disabled:cursor-not-allowed
                         text-white font-semibold px-6 py-3.5 rounded-xl transition-colors
                         whitespace-nowrap text-sm flex items-center gap-2 justify-center"
            >
              {loading ? (
                <>
                  <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                  </svg>
                  Iniciando...
                </>
              ) : (
                <>Obtener mi diagnóstico →</>
              )}
            </button>
          </div>

          {error && (
            <p className="text-red-400 text-sm mt-3 text-left">{error}</p>
          )}

          <p className="text-zinc-600 text-xs mt-3">
            Gratis · Sin tarjeta · En menos de 5 minutos
          </p>
        </form>
      </section>

      {/* Cómo funciona */}
      <section className="border-t border-zinc-900 px-6 py-16">
        <div className="max-w-3xl mx-auto">
          <p className="text-xs font-semibold text-zinc-500 tracking-widest uppercase text-center mb-10">
            Cómo funciona
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                step: '01',
                title: 'Ingresa tu correo y cuéntanos sobre tu tienda',
                desc: 'Te hacemos 6 preguntas rápidas para personalizar el análisis.',
              },
              {
                step: '02',
                title: 'La IA analiza tu e-commerce en tiempo real',
                desc: 'Capturamos y evaluamos tu tienda con 8 criterios de conversión.',
              },
              {
                step: '03',
                title: 'Recibe tu diagnóstico personalizado',
                desc: 'Un informe con los cuellos de botella exactos de tu estrategia creativa.',
              },
            ].map((item) => (
              <div key={item.step} className="flex gap-4">
                <span className="text-2xl font-bold text-zinc-800 shrink-0">{item.step}</span>
                <div>
                  <h3 className="font-semibold text-white text-sm mb-1">{item.title}</h3>
                  <p className="text-zinc-500 text-sm leading-relaxed">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Qué incluye */}
      <section className="border-t border-zinc-900 px-6 py-16">
        <div className="max-w-3xl mx-auto">
          <p className="text-xs font-semibold text-zinc-500 tracking-widest uppercase text-center mb-10">
            Qué incluye el diagnóstico
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                icon: '◎',
                title: 'Auditoría visual de tu tienda',
                desc: '8 dimensiones evaluadas: propuesta de valor, fotografía, conversión, confianza y más.',
              },
              {
                icon: '⚠',
                title: 'Cuellos de botella identificados',
                desc: 'Los 3 puntos críticos que más están impactando tus ventas, con explicación de por qué.',
              },
              {
                icon: '◈',
                title: 'Plan de acción estratégico',
                desc: 'Prioridades de implementación ordenadas por impacto. Se desbloquea en tu sesión con El Solar.',
              },
            ].map((item) => (
              <div key={item.title} className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-5">
                <span className="text-orange-500 text-xl mb-3 block">{item.icon}</span>
                <h3 className="font-semibold text-white text-sm mb-2">{item.title}</h3>
                <p className="text-zinc-500 text-sm leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-zinc-900 px-6 py-6 text-center">
        <p className="text-zinc-600 text-xs">
          © 2026 El Solar Creative Group ·{' '}
          <a href="mailto:diagnostico@elsolaragencia.co" className="hover:text-zinc-400 transition-colors">
            diagnostico@elsolaragencia.co
          </a>
        </p>
      </footer>
    </main>
  )
}
