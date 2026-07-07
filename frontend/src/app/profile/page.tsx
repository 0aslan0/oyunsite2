'use client'

import { PremiumNavbar } from '@/components/navigation/premium-navbar'
import { PlayerProfile } from '@/components/profile/player-profile'

export default function ProfilePage() {
  return (
    <div className="min-h-screen bg-bg-primary">
      <PremiumNavbar />
      <PlayerProfile />
    </div>
  )
}
