'use client'

import { useEffect, useState } from 'react'

interface GoogleAdsProps {
  adSlot: string
  adFormat?: 'auto' | 'rectangle' | 'horizontal' | 'vertical'
  className?: string
  fullWidth?: boolean
}

export function GoogleAds({ 
  adSlot, 
  adFormat = 'auto',
  className = '',
  fullWidth = false 
}: GoogleAdsProps) {
  const [isLoaded, setIsLoaded] = useState(false)

  useEffect(() => {
    // Load Google Ads script
    const script = document.createElement('script')
    script.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-XXXXXXXXXXXXXXXX'
    script.async = true
    script.crossOrigin = 'anonymous'
    document.head.appendChild(script)

    setIsLoaded(true)

    return () => {
      // Cleanup
      const existingScript = document.querySelector('script[src*="pagead2.googlesyndication.com"]')
      if (existingScript) {
        existingScript.remove()
      }
    }
  }, [])

  const getAdSize = () => {
    switch (adFormat) {
      case 'rectangle':
        return ['300,250']
      case 'horizontal':
        return ['728,90']
      case 'vertical':
        return ['160,600']
      default:
        return fullWidth ? ['728,90'] : ['300,250']
    }
  }

  if (!isLoaded) {
    return (
      <div className={`ad-container ${className}`}>
        <div className="spinner" />
      </div>
    )
  }

  return (
    <div className={`ad-container ${className}`}>
      <ins
        className="adsbygoogle block"
        style={{ display: 'block' }}
        data-ad-client="ca-pub-XXXXXXXXXXXXXXXX"
        data-ad-slot={adSlot}
        data-ad-format={adFormat}
        data-full-width-responsive={fullWidth ? 'true' : 'false'}
      />
    </div>
  )
}

export function AdBanner({ position = 'top' }: { position?: 'top' | 'bottom' }) {
  return (
    <div className="ad-banner">
      <GoogleAds 
        adSlot={position === 'top' ? '1234567890' : '0987654321'}
        adFormat="horizontal"
        fullWidth
      />
    </div>
  )
}

export function AdSidebar() {
  return (
    <div className="ad-sidebar">
      <GoogleAds 
        adSlot="5678901234"
        adFormat="vertical"
      />
    </div>
  )
}
