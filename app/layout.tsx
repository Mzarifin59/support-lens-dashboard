import { Geist, Geist_Mono } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import './globals.css'

const geistSans = Geist({ subsets: ['latin'], variable: '--font-geist-sans' })
const geistMono = Geist_Mono({ subsets: ['latin'], variable: '--font-geist-mono' })

export const metadata: Metadata = {
  title: { default: 'SupportLens — Analytics & Prioritas Tiket', template: '%s | SupportLens' },
  description: 'Dashboard analitik dukungan dan prioritas tiket berbasis SAW.',
  applicationName: 'SupportLens',
}
export const viewport: Viewport = { themeColor: '#f5f6f8', colorScheme: 'light' }

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="id" className="bg-background"><body className={`${geistSans.variable} ${geistMono.variable} font-sans antialiased`}>{children}{process.env.NODE_ENV === 'production' && <Analytics />}</body></html>
}
