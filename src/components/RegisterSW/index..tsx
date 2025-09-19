'use client'

import { useEffect } from 'react'

export default function RegisterSW() {
  useEffect(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker
        .register('/sw.js')
        .then((registration) => {
         
        })
        .catch((error) => {
          console.error('❌ Falha ao registrar o Service Worker:', error)
        })
    }
  }, [])

  return null
}
