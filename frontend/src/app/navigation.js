import { LayoutDashboard, ReceiptText, Wallet, Images, HardHat, FileChartColumn } from 'lucide-react'

export const navItems = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'expenses', label: 'Daily expenses', icon: ReceiptText },
  { id: 'payments', label: 'Client payments', icon: Wallet },
  { id: 'bills', label: 'Bill gallery', icon: Images },
  { id: 'progress', label: 'Project progress', icon: HardHat },
  { id: 'reports', label: 'Reports & backup', icon: FileChartColumn }
]
