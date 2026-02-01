import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Stream Monitor - Real-time USGS Gauge Data',
  description: 'Interactive map showing real-time stream gauge data with flow status, trends, and water temperature',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
