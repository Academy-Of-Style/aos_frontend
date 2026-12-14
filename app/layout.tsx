import { Analytics } from '@vercel/analytics/next'
import { Cormorant_Garamond, DM_Sans, Montserrat, Playfair_Display } from 'next/font/google'
import type { Metadata, Viewport } from 'next'

const playfair = Playfair_Display({ subsets: ['latin'], variable: '--font-playfair' })
const cormorant = Cormorant_Garamond({ subsets: ['latin'], variable: '--font-cormorant' })
const dmSans = DM_Sans({ subsets: ['latin'], variable: '--font-dm-sans' })
const montserrat = Montserrat({ subsets: ['latin'], variable: '--font-montserrat' })
import './globals.css'

export const metadata: Metadata = {
  title: 'AOS · Client Intelligence',
  description: 'The Academy of Style client relationship and styling intelligence workspace.',
  generator: 'v0.app',
}

export const viewport: Viewport = {
  colorScheme: 'light',
  themeColor: '#054d40',
  userScalable: true,
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className="bg-background">
      <body className={`${playfair.variable} ${cormorant.variable} ${dmSans.variable} ${montserrat.variable} antialiased`}>
        {children}
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
