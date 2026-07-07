'use client'

import { PremiumNavbar } from '@/components/navigation/premium-navbar'
import { RoomCreator } from '@/components/room/room-creator'

export default function CreateRoomPage() {
  return (
    <div className="min-h-screen bg-bg-primary">
      <PremiumNavbar />
      <RoomCreator />
    </div>
  )
}
