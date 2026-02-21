'use client'

import { useState, KeyboardEvent } from 'react'
import { useRouter, useParams } from 'next/navigation'

const TOTAL_STEPS = 6

type Answers = {
  ecommerceUrl: string
  instagramUser: string
  yearsActive: string
  teamSize: string
  mainObstacle: string
  goal6Months: string
}

export default function DiagnosticoPage() {
  const router = useRouter()
  const params = useParams()
  const sessionId = params.sessionId as string

  const [step, setStep] = useState(1)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [answers, setAnswers] = useState<Answers>({
    ecommerceUrl: '',
    instagramUser: '',
    yearsActive: '',
    teamSize: '',
    mainObstacle: '',
    goal6Months: '',
  })

  const validateStep = (): boolean => {
    setError('')
    if (step === 1) {
      if (!answers.ecommerceUrl.startsWith('http')) {
        setError('Ingresa una URL válida (ej: https://mitionda.com)')
        return false
      }
    }
    if (step === 5 && answers.mainObstacle.length < 10) {
      setError('Cuéntanos un poco más — mínimo 10 caracteres')
      return false
    }
    if (step === 6 && answers.goal6Months.length < 10) {
      setError('Cuéntanos un poco más — mínimo 10 caracteres')
      return false
    }
    return true
  }

  const nextStep = async () => {
    if (!validateStep()) return
    if (step < TOTAL_STEPS) {
      setStep(step + 1)
    } else {
      await handleSubmit()
    }
  }

  const handleSubmit = async () => {
    setLoading(true)
    try {
      await fetch('/ecom/api/diagnostic', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId, ...answers }),
      })
      router.push(`/reporte/${sessionId}`)
    } catch {
      setError('Error de conexión. Intenta de nuevo.')
      setLoading(false)
    }
  }

  const handleKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Enter' && step !== 5 && step !== 6) {
      e.preventDefault()
      nextStep()
    }
  }

  const selectOption = (field: keyof Answers, value: string) => {
    setAnswers({ ...answers, [field]: value })
    setError('')
    // Auto-advance on option steps
    setTimeout(() => setStep(s => s + 1), 180)
  }

  const progress = (step / TOTAL_STEPS) * 100

  return (
    <main className="min-h-screen flex flex-col">
      {/* Progress bar */}
      <div className="h-0.5 bg-zinc-900 w-full">
        <div
          className="h-0.5 bg-orange-500 transition-all duration-500 ease-out"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Nav */}
      <nav className="px-6 py-4 flex items-center justify-between">
        <span className="font-semibold text-xs tracking-wide text-zinc-600">
          EL SOLAR <span className="text-zinc-800">·</span> CREATIVE GROUP
        </span>
        <span className="text-xs text-zinc-600">
          {step} <span className="text-zinc-700">/</span> {TOTAL_STEPS}
        </span>
      </nav>

      {/* Step content */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 py-16 max-w-xl mx-auto w-full">

        {/* Step 1: URL de la tienda */}
        {step === 1 && (
          <StepLayout
            question="¿Cuál es el link de tu tienda online?"
            hint="Incluye el https://"
          >
            <input
              type="url"
              value={answers.ecommerceUrl}
              onChange={(e) => setAnswers({ ...answers, ecommerceUrl: e.target.value })}
              onKeyDown={handleKeyDown}
              placeholder="https://mitionda.com"
              autoFocus
              className={inputClass}
            />
          </StepLayout>
        )}

        {/* Step 2: Instagram */}
        {step === 2 && (
          <StepLayout
            question="¿Cuál es el usuario de Instagram de tu marca?"
            hint="Opcional — lo usamos para personalizar tu diagnóstico"
          >
            <input
              type="text"
              value={answers.instagramUser}
              onChange={(e) => setAnswers({ ...answers, instagramUser: e.target.value })}
              onKeyDown={handleKeyDown}
              placeholder="@tumarca"
              autoFocus
              className={inputClass}
            />
          </StepLayout>
        )}

        {/* Step 3: Tiempo activo */}
        {step === 3 && (
          <StepLayout question="¿Cuánto tiempo lleva activo tu e-commerce?">
            <div className="flex flex-col gap-3 w-full">
              {['Menos de 1 año', '1-2 años', '3+ años'].map((opt) => (
                <OptionButton
                  key={opt}
                  label={opt}
                  selected={answers.yearsActive === opt}
                  onClick={() => selectOption('yearsActive', opt)}
                />
              ))}
            </div>
          </StepLayout>
        )}

        {/* Step 4: Tamaño del equipo */}
        {step === 4 && (
          <StepLayout question="¿Cuántas personas trabajan en tu negocio?">
            <div className="flex flex-col gap-3 w-full">
              {['Solo yo', '2-3 personas', '4-10 personas', 'Más de 10'].map((opt) => (
                <OptionButton
                  key={opt}
                  label={opt}
                  selected={answers.teamSize === opt}
                  onClick={() => selectOption('teamSize', opt)}
                />
              ))}
            </div>
          </StepLayout>
        )}

        {/* Step 5: Obstáculo */}
        {step === 5 && (
          <StepLayout
            question="¿Cuál sientes que es tu principal obstáculo ahora mismo?"
            hint="Sé específico — esto personaliza tu diagnóstico"
          >
            <textarea
              value={answers.mainObstacle}
              onChange={(e) => setAnswers({ ...answers, mainObstacle: e.target.value })}
              placeholder="Ej: Tengo tráfico pero no convierto, mis anuncios no generan ventas, no sé qué mejorar primero..."
              autoFocus
              rows={4}
              className={`${inputClass} resize-none`}
            />
          </StepLayout>
        )}

        {/* Step 6: Meta a 6 meses */}
        {step === 6 && (
          <StepLayout
            question="¿Dónde quisieras estar con tu e-commerce en 6 meses?"
            hint="Esto ayuda a orientar el plan de acción hacia tus objetivos reales"
          >
            <textarea
              value={answers.goal6Months}
              onChange={(e) => setAnswers({ ...answers, goal6Months: e.target.value })}
              placeholder="Ej: Quiero doblar mis ventas, llegar a 100 órdenes/mes, tener un ROAS mayor a 3..."
              autoFocus
              rows={4}
              className={`${inputClass} resize-none`}
            />
          </StepLayout>
        )}

        {/* Error */}
        {error && (
          <p className="text-red-400 text-sm mt-4 text-center">{error}</p>
        )}

        {/* Navigation buttons */}
        <div className="flex items-center gap-4 mt-8 w-full">
          {step > 1 && (
            <button
              onClick={() => { setStep(step - 1); setError('') }}
              className="text-zinc-500 hover:text-zinc-300 text-sm transition-colors px-4 py-2"
            >
              ← Volver
            </button>
          )}

          {/* Only show "Siguiente" for text input steps, not option steps */}
          {(step === 1 || step === 2 || step === 5 || step === 6) && (
            <button
              onClick={nextStep}
              disabled={loading}
              className="flex-1 bg-orange-500 hover:bg-orange-400 disabled:opacity-60
                         text-white font-semibold py-3.5 rounded-xl transition-colors
                         flex items-center justify-center gap-2 text-sm"
            >
              {loading ? (
                <>
                  <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                  </svg>
                  Iniciando análisis...
                </>
              ) : step === TOTAL_STEPS ? (
                'Generar mi diagnóstico →'
              ) : (
                'Siguiente →'
              )}
            </button>
          )}
        </div>
      </div>
    </main>
  )
}

// Sub-components
const inputClass = `w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3.5
  text-white placeholder-zinc-600 focus:outline-none focus:border-orange-500
  transition-colors text-base`

function StepLayout({
  question,
  hint,
  children,
}: {
  question: string
  hint?: string
  children: React.ReactNode
}) {
  return (
    <div className="w-full">
      <h2 className="text-2xl md:text-3xl font-bold text-white mb-2 leading-snug">
        {question}
      </h2>
      {hint && <p className="text-zinc-500 text-sm mb-6">{hint}</p>}
      {!hint && <div className="mb-6" />}
      {children}
    </div>
  )
}

function OptionButton({
  label,
  selected,
  onClick,
}: {
  label: string
  selected: boolean
  onClick: () => void
}) {
  return (
    <button
      onClick={onClick}
      className={`w-full text-left px-5 py-4 rounded-xl border transition-all text-sm font-medium
        ${selected
          ? 'border-orange-500 bg-orange-500/10 text-white'
          : 'border-zinc-800 bg-zinc-900/50 text-zinc-300 hover:border-zinc-600 hover:text-white'
        }`}
    >
      {label}
    </button>
  )
}
