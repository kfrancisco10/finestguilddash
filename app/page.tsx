'use client'

import { Shield } from 'lucide-react'
import { AuthProvider, useAuth } from '@/lib/auth-context'
import { Header } from '@/components/header'
import { ClassStats } from '@/components/class-stats'
import { MemberTable } from '@/components/member-table'
import { MemberCards } from '@/components/member-cards'
import { AdminPanel } from '@/components/admin-panel'
import { AuctionAssignments } from '@/components/auction-assignments'
import { InfoSidebar } from '@/components/info-sidebar'
import { useMembers, useEvents, useAnnouncements, useAuction } from '@/lib/use-guild-data'
import { guildOverview } from '@/lib/guild-data'
import { useState } from 'react'

function DashboardContent() {
  const { isAdmin } = useAuth()
  const [showAdmin, setShowAdmin] = useState(false)
  
  // Data from database
  const { members, addMember, updateMember, deleteMember } = useMembers()
  const { events, addEvent, deleteEvent } = useEvents()
  const { announcements, addAnnouncement, deleteAnnouncement } = useAnnouncements()
  const { items: auctionItems, assignments: auctionAssignments, addAssignment, deleteAssignment } = useAuction()

  return (
    <div className="min-h-screen bg-background">
      <Header onAdminClick={() => setShowAdmin(true)} />
      
      {/* Info Sidebar */}
      <InfoSidebar 
        guildName={guildOverview.name}
        server={guildOverview.server}
        members={members}
        announcements={announcements}
        events={events}
      />

      <main className="container mx-auto px-4 py-6">
        {/* Main Content */}
        <div className="space-y-6">
          {/* Auction Assignments Section */}
          <section>
            <AuctionAssignments assignments={auctionAssignments} />
          </section>

          {/* Members & Class Statistics Section */}
          <section>
            <h2 className="text-lg font-semibold text-ro-pink mb-4">Guild Roster</h2>
            <div className="grid gap-4 lg:grid-cols-2">
              {/* Members */}
              <div>
                {/* Desktop Table */}
                <div className="hidden lg:block">
                  <MemberTable members={members} title="Guild Members" showAll />
                </div>
                {/* Mobile Cards */}
                <div className="lg:hidden">
                  <MemberCards members={members} title="Guild Members" />
                </div>
              </div>
              {/* Class Statistics */}
              <ClassStats members={members} />
            </div>
          </section>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-border mt-12">
        <div className="container mx-auto px-4 py-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-muted-foreground">
            <div className="flex items-center gap-2">
              <Shield className="h-4 w-4 text-primary" />
              <span>Finest Guild Dashboard</span>
            </div>
            <div className="text-center">
              <p>Ragnarok Origin Classic - {guildOverview.server}</p>
            </div>
            <div>
              <p>{members.length} Members</p>
            </div>
          </div>
        </div>
      </footer>

      {/* Admin Panel */}
      {isAdmin && (
        <AdminPanel 
          open={showAdmin} 
          onClose={() => setShowAdmin(false)} 
          members={members}
          onAddMember={addMember}
          onUpdateMember={updateMember}
          onDeleteMember={deleteMember}
          events={events}
          onAddEvent={addEvent}
          onDeleteEvent={deleteEvent}
          announcements={announcements}
          onAddAnnouncement={addAnnouncement}
          onDeleteAnnouncement={deleteAnnouncement}
          auctionItems={auctionItems}
          auctionAssignments={auctionAssignments}
          onAddAssignment={addAssignment}
          onDeleteAssignment={deleteAssignment}
        />
      )}
    </div>
  )
}

export default function Home() {
  return (
    <AuthProvider>
      <DashboardContent />
    </AuthProvider>
  )
}
