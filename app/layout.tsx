'use client'

import './globals.css'
import { Montserrat, Lato, Playfair_Display } from 'next/font/google'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Toaster } from 'react-hot-toast'
import { Metadata } from 'next'

const montserrat = Montserrat({
  subsets: ['latin'],
  variable: '--font-montserrat',
  weight: ['100', '200', '300', '400', '500', '600', '700'],
})

const lato = Lato({
  subsets: ['latin'],
  variable: '--font-lato',
  weight: ['300', '400', '700'],
})

const playfair = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-playfair',
  style: ['normal', 'italic'],
  weight: ['400', '500', '600', '700'],
})

const metadata: Metadata = {
  title: 'Hair Engineer',
  description: 'Book your next hairstyle with us',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const router = useRouter()
  
  // Disabled the long press admin access feature as it was triggering randomly
  // and interfering with normal user interactions (scrolling, reading, etc.)
  // Admin can access via /admin/login directly

  return (
    <html lang="en" className={`${montserrat.variable} ${lato.variable} ${playfair.variable}`}>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1.0, user-scalable=yes" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Herr+Von+Muellerhoff&family=Libre+Baskerville:ital,wght@0,400;0,700;1,400&display=swap" rel="stylesheet" />
        <link href="https://fonts.googleapis.com/css2?family=Bebas+Neue&display=swap" rel="stylesheet" />
      </head>
      <body 
        className="font-lato bg-black text-white flex items-center justify-center min-h-screen overflow-x-hidden"
      >
        <Toaster 
          position="top-right"
          toastOptions={{
            style: {
              background: 'rgba(0, 0, 0, 0.8)',
              color: '#fff',
              backdropFilter: 'blur(10px)',
              border: '1px solid rgba(255, 215, 0, 0.3)',
            },
          }}
        />
        <div className="w-full max-w-screen-lg mx-auto h-screen overflow-y-auto relative flex flex-col items-center justify-center">
          {children}
        </div>
      </body>
    </html>
  )
}

