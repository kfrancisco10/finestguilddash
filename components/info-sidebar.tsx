'use client'

import { useState } from 'react'
import { ChevronRight, Shield, Megaphone, Calendar, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { GuildOverview } from './guild-overview'
import { Announcements } from './announcements'
import { Events } from './events'
import type { GuildMember, Announcement, GuildEvent } from '@/lib/types'

interface InfoSidebarProps {
  guildName: string
  server: string
  members: GuildMember[]
  announcements: Announcement[]
  events: GuildEvent[]
}

type TabType = 'overview' | 'announcements' | 'events' | null

export function InfoSidebar({ 
  guildName, 
  server, 
  members, 
  announcements, 
  events 
}: InfoSidebarProps) {
  const [activeTab, setActiveTab] = useState<TabType>(null)

  const toggleTab = (tab: TabType) => {
    setActiveTab(activeTab === tab ? null : tab)
  }

  const isOpen = activeTab !== null

  return (
    <>
      {/* Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
          onClick={() => setActiveTab(null)}
        />
      )}

      {/* Tab Buttons - Always visible on right side */}
      <div className="fixed right-0 top-1/2 -translate-y-1/2 z-50 flex flex-col gap-1">
        <TabButton 
          icon={<Shield className="h-5 w-5" />}
          label="Overview"
          isActive={activeTab === 'overview'}
          onClick={() => toggleTab('overview')}
        />
        <TabButton 
          icon={<Megaphone className="h-5 w-5" />}
          label="News"
          isActive={activeTab === 'announcements'}
          onClick={() => toggleTab('announcements')}
          badge={announcements.length}
        />
        <TabButton 
          icon={<Calendar className="h-5 w-5" />}
          label="Events"
          isActive={activeTab === 'events'}
          onClick={() => toggleTab('events')}
          badge={events.length}
        />
      </div>

      {/* Sidebar Panel */}
      <div className={cn(
        "fixed top-0 right-0 h-full z-50 transition-transform duration-300 ease-in-out",
        "w-[360px] sm:w-[400px]",
        isOpen ? "translate-x-0" : "translate-x-full"
      )}>
        <div className="h-full bg-card/95 backdrop-blur-md border-l-2 border-primary shadow-2xl shadow-primary/20 overflow-y-auto">
          {/* Header */}
          <div className="sticky top-0 bg-card/95 backdrop-blur-md border-b border-primary/30 p-4 flex items-center justify-between">
            <h3 className="text-xl font-bold text-primary flex items-center gap-2">
              {activeTab === 'overview' && (
                <>
                  <Shield className="h-6 w-6" />
                  Guild Overview
                </>
              )}
              {activeTab === 'announcements' && (
                <>
                  <Megaphone className="h-6 w-6" />
                  Announcements
                </>
              )}
              {activeTab === 'events' && (
                <>
                  <Calendar className="h-6 w-6" />
                  Upcoming Events
                </>
              )}
            </h3>
            <button 
              onClick={() => setActiveTab(null)}
              className="p-2 hover:bg-primary/20 rounded-full transition-colors"
            >
              <X className="h-5 w-5 text-primary" />
            </button>
          </div>
          
          {/* Content */}
          <div className="p-4">
            {activeTab === 'overview' && (
              <GuildOverview guildName={guildName} server={server} members={members} />
            )}
            {activeTab === 'announcements' && (
              <Announcements announcements={announcements} />
            )}
            {activeTab === 'events' && (
              <Events events={events} />
            )}
          </div>
        </div>
      </div>
    </>
  )
}

interface TabButtonProps {
  icon: React.ReactNode
  label: string
  isActive: boolean
  onClick: () => void
  badge?: number
}

function TabButton({ icon, label, isActive, onClick, badge }: TabButtonProps) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "flex items-center justify-center gap-2 rounded-l-xl transition-all",
        "border-2 border-r-0 shadow-lg",
        "text-sm font-semibold whitespace-nowrap",
        "hover:shadow-xl",
        // Mobile: icon only, smaller padding
        "p-2.5 sm:pl-3 sm:pr-4 sm:py-3",
        "sm:hover:pl-5",
        isActive 
          ? "bg-primary text-primary-foreground border-primary shadow-primary/30" 
          : "bg-card border-primary/50 hover:bg-primary/20 hover:border-primary"
      )}
    >
      <span>{icon}</span>
      <span className="hidden sm:inline">{label}</span>
      {badge !== undefined && badge > 0 && (
        <span className={cn(
          "hidden sm:inline ml-1 px-2 py-0.5 text-xs font-bold rounded-full",
          isActive 
            ? "bg-primary-foreground/20 text-primary-foreground" 
            : "bg-primary text-primary-foreground"
        )}>
          {badge}
        </span>
      )}
      <ChevronRight className={cn(
        "h-4 w-4 transition-transform hidden sm:block",
        isActive && "rotate-180"
      )} />
    </button>
  )
}
