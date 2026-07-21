'use client'

import { Zap, Inbox, CheckCircle2, Calendar } from 'lucide-react'

export type Screen = 'capture' | 'inbox' | 'today' | 'calendar'

interface NavigationProps {
  activeScreen: Screen
  onScreenChange: (screen: Screen) => void
  inboxCount?: number
}

export default function Navigation({
  activeScreen,
  onScreenChange,
  inboxCount,
}: NavigationProps) {
  const tabs: Array<{ id: Screen; label: string; icon: React.ReactNode }> = [
    { id: 'capture', label: 'Capture', icon: <Zap className="w-5 h-5" /> },
    { id: 'inbox', label: 'Inbox', icon: <Inbox className="w-5 h-5" /> },
    { id: 'today', label: 'Today', icon: <CheckCircle2 className="w-5 h-5" /> },
    { id: 'calendar', label: 'Calendar', icon: <Calendar className="w-5 h-5" /> },
  ]

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 md:relative md:border-t-0 md:bg-gradient-to-b md:from-[#0f3a66] md:to-[#164b85]">
      <div className="flex justify-around items-center h-16 md:h-auto md:flex-col md:w-24">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => onScreenChange(tab.id)}
            className={`flex-1 md:flex-none flex flex-col items-center justify-center gap-1 py-2 px-3 transition-colors relative ${
              activeScreen === tab.id
                ? 'text-[#0f3a66] md:text-white'
                : 'text-gray-500 hover:text-gray-700 md:text-gray-300 md:hover:text-white'
            }`}
          >
            {tab.icon}
            <span className="text-xs font-medium">{tab.label}</span>
            {tab.id === 'inbox' && inboxCount !== undefined && inboxCount > 0 && (
              <span className="absolute top-1 right-1 md:top-0 md:right-0 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold">
                {inboxCount > 9 ? '9+' : inboxCount}
              </span>
            )}
          </button>
        ))}
      </div>
    </nav>
  )
}
