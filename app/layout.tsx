import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Diagnóstico Creativo — El Solar',
  description: 'Analizamos tu tienda con IA y te entregamos un diagnóstico personalizado con los puntos de fuga exactos de tu estrategia creativa.',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="es">
      <body className="bg-[#0a0a0a] text-white min-h-screen">
        {children}
      </body>
    </html>
  )
}
