'use client'

import { PremiumNavbar } from '@/components/navigation/premium-navbar'
import { ProfessionalDashboard } from '@/components/admin/professional-dashboard'

export default function AdminPage() {
  return (
    <div className="min-h-screen bg-bg-primary">
      <PremiumNavbar />
      <ProfessionalDashboard />
    </div>
  )
}
