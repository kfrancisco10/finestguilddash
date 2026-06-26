'use client'

import { useState, useEffect } from 'react'
import { 
  X, 
  Users, 
  Megaphone, 
  Calendar as CalendarIcon, 
  Plus,
  Trash2,
  Shield,
  Package,
  UserCog,
  History,
  Upload,
  Feather
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Calendar } from '@/components/ui/calendar'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { format, parseISO } from 'date-fns'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { formatDate, formatDateTime } from '@/lib/date-utils'
import type { GuildMember, Announcement, GuildEvent, GuildPosition, RoClass, AuctionAssignment, AuctionItem } from '@/lib/types'

interface AdminPanelProps {
  open: boolean
  onClose: () => void
  members: GuildMember[]
  onAddMember: (member: Omit<GuildMember, 'id' | 'joinedAt'>) => Promise<GuildMember>
  onUpdateMember: (id: string, updates: Partial<GuildMember>) => Promise<void>
  onDeleteMember: (id: string) => Promise<void>
  events: GuildEvent[]
  onAddEvent: (event: Omit<GuildEvent, 'id'>) => Promise<GuildEvent>
  onDeleteEvent: (id: string) => Promise<void>
  announcements: Announcement[]
  onAddAnnouncement: (announcement: Omit<Announcement, 'id' | 'createdAt'>) => Promise<Announcement>
  onDeleteAnnouncement: (id: string) => Promise<void>
  auctionItems: AuctionItem[]
  auctionAssignments: AuctionAssignment[]
  onAddAssignment: (assignment: Omit<AuctionAssignment, 'id' | 'assignedAt'>) => Promise<AuctionAssignment>
  onDeleteAssignment: (id: string) => Promise<void>
}

const positions: GuildPosition[] = ['Main', 'Elite']
const transClasses: RoClass[] = [
  'Lord Knight', 'Paladin',
  'High Wizard', 'Professor',
  'Sniper', 'Clown', 'Gypsy',
  'Assassin Cross', 'Stalker',
  'High Priest', 'Champion',
  'Mastersmith', 'Biochemist',
  'Summoner'
]

const classCategories = [
  { label: 'All Classes', value: 'all' },
  { label: 'Swordsman Tree', value: 'swordsman', classes: ['Swordsman', 'Lord Knight', 'Paladin'] },
  { label: 'Mage Tree', value: 'mage', classes: ['Mage', 'High Wizard', 'Professor'] },
  { label: 'Archer Tree', value: 'archer', classes: ['Archer', 'Sniper', 'Bard', 'Clown', 'Gypsy'] },
  { label: 'Thief Tree', value: 'thief', classes: ['Thief', 'Assassin Cross', 'Stalker'] },
  { label: 'Acolyte Tree', value: 'acolyte', classes: ['Acolyte', 'High Priest', 'Champion'] },
  { label: 'Merchant Tree', value: 'merchant', classes: ['Merchant', 'Mastersmith', 'Biochemist'] },
  { label: 'Doram', value: 'doram', classes: ['Doram', 'Summoner'] }
]

const classColors: Record<string, string> = {
  'Swordsman': 'bg-red-500/20 text-red-400 border-red-500/30',
  'Lord Knight': 'bg-red-500/20 text-red-400 border-red-500/30',
  'Paladin': 'bg-red-500/20 text-red-400 border-red-500/30',
  'Mage': 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  'High Wizard': 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  'Professor': 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  'Archer': 'bg-green-500/20 text-green-400 border-green-500/30',
  'Sniper': 'bg-green-500/20 text-green-400 border-green-500/30',
  'Bard': 'bg-green-500/20 text-green-400 border-green-500/30',
  'Clown': 'bg-green-500/20 text-green-400 border-green-500/30',
  'Gypsy': 'bg-green-500/20 text-green-400 border-green-500/30',
  'Thief': 'bg-purple-500/20 text-purple-400 border-purple-500/30',
  'Assassin Cross': 'bg-purple-500/20 text-purple-400 border-purple-500/30',
  'Stalker': 'bg-purple-500/20 text-purple-400 border-purple-500/30',
  'Acolyte': 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
  'High Priest': 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
  'Champion': 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
  'Merchant': 'bg-orange-500/20 text-orange-400 border-orange-500/30',
  'Mastersmith': 'bg-orange-500/20 text-orange-400 border-orange-500/30',
  'Biochemist': 'bg-orange-500/20 text-orange-400 border-orange-500/30',
  'Doram': 'bg-pink-500/20 text-pink-400 border-pink-500/30',
  'Summoner': 'bg-pink-500/20 text-pink-400 border-pink-500/30',
  'Unknown': 'bg-muted text-muted-foreground border-border'
}

export function AdminPanel({ 
  open, 
  onClose, 
  members,
  onAddMember,
  onUpdateMember,
  onDeleteMember,
  events,
  onAddEvent,
  onDeleteEvent,
  announcements,
  onAddAnnouncement,
  onDeleteAnnouncement,
  auctionItems,
  auctionAssignments,
  onAddAssignment,
  onDeleteAssignment
}: AdminPanelProps) {
  // Admin activity logs
  interface AdminLog {
    id: string
    adminEmail: string
    adminName: string | null
    action: string
    actionType: string
    details: Record<string, unknown> | null
    createdAt: string
  }
  const [adminLogs, setAdminLogs] = useState<AdminLog[]>([])
  const [logsLoading, setLogsLoading] = useState(false)

  // Filters
  const [memberClassFilter, setMemberClassFilter] = useState<string>('all')
  const [auctionMemberSearch, setAuctionMemberSearch] = useState<string>('')
  
  // New announcement form
  const [newAnnouncement, setNewAnnouncement] = useState({
    title: '',
    content: '',
    isPinned: false,
    isAdminOnly: false
  })
  
  // New event form
  const [newEvent, setNewEvent] = useState({
    title: '',
    description: '',
    date: '',
    type: 'Other' as GuildEvent['type'],
    isAdminOnly: false
  })

  // New auction assignment
  const [selectedItemId, setSelectedItemId] = useState<string>(auctionItems[0]?.id || '')
  const [selectedMemberId, setSelectedMemberId] = useState<string>('')
  const [assignmentNumbers, setAssignmentNumbers] = useState<string>('')
  const [auctionDate, setAuctionDate] = useState<string>(new Date().toISOString().split('T')[0])
  const [auctionType, setAuctionType] = useState<'Guild League' | 'League Prizes' | 'Emperium Overrun'>('Guild League')

  // Party/Feathers management
  interface ParsedParty {
    id?: string
    partyNumber: number
    members: string[]
    pages?: number[]
  }
  const [parties, setParties] = useState<ParsedParty[]>([])
  const [partyLoading, setPartyLoading] = useState(false)
  const [partyDate, setPartyDate] = useState<string>(new Date().toISOString().split('T')[0])
  const [uploadError, setUploadError] = useState<string>('')
  const [editingParty, setEditingParty] = useState<number | null>(null)
  const [editPartyMembers, setEditPartyMembers] = useState<string>('')
  const [editPartyPages, setEditPartyPages] = useState<string>('')
  const [partyAssignAuctionType, setPartyAssignAuctionType] = useState<'Guild League' | 'League Prizes' | 'Emperium Overrun'>('Emperium Overrun')
  const [assignmentFilterType, setAssignmentFilterType] = useState<'all' | 'Guild League' | 'League Prizes' | 'Emperium Overrun'>('all')
  const [assignmentFilterItem, setAssignmentFilterItem] = useState<string>('all')
  const [assignmentSearch, setAssignmentSearch] = useState<string>('')

  // New member form
  const [newMember, setNewMember] = useState({
    ign: '',
    class: 'Lord Knight' as RoClass,
    position: 'Elite' as GuildPosition
  })

  // Admin users management
  const [adminUsers, setAdminUsers] = useState<Array<{
    id: string
    email: string
    name: string | null
    is_active: boolean
    created_at: string
  }>>([])
  const [newAdmin, setNewAdmin] = useState({
    email: '',
    password: '',
    name: ''
  })
  const [adminLoading, setAdminLoading] = useState(false)

  // Fetch admin users and logs
  useEffect(() => {
    if (open) {
      fetchAdminUsers()
      fetchAdminLogs()
      fetchPartiesFromDB()
    }
  }, [open])

  const fetchAdminUsers = async () => {
    try {
      const res = await fetch('/api/admin-users')
      if (res.ok) {
        const data = await res.json()
        setAdminUsers(data)
      }
    } catch (error) {
      console.error('Failed to fetch admin users:', error)
    }
  }

  const fetchPartiesFromDB = async () => {
    try {
      const res = await fetch('/api/parties')
      if (res.ok) {
        const data = await res.json()
        // Convert saved parties to ParsedParty format
        const parsedParties: ParsedParty[] = data.map((p: { id: string; partyNumber: number; pages?: number[]; members: { memberIgn: string }[] }) => ({
          id: p.id,
          partyNumber: p.partyNumber,
          members: p.members.map((m: { memberIgn: string }) => m.memberIgn),
          pages: p.pages || []
        }))
        setParties(parsedParties)
      }
    } catch (error) {
      console.error('Failed to fetch parties:', error)
    }
  }

  const fetchAdminLogs = async () => {
    setLogsLoading(true)
    try {
      const res = await fetch('/api/admin-logs')
      if (res.ok) {
        const data = await res.json()
        setAdminLogs(data)
      }
    } catch (error) {
      console.error('Failed to fetch admin logs:', error)
    } finally {
      setLogsLoading(false)
    }
  }

  const logAction = async (action: string, actionType: string, details?: Record<string, unknown>) => {
    try {
      const res = await fetch('/api/admin-logs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          adminEmail: 'admin@guild.com',
          adminName: 'Admin',
          action,
          actionType,
          details
        })
      })
      if (res.ok) {
        const newLog = await res.json()
        setAdminLogs(prev => [newLog, ...prev])
      }
    } catch (error) {
      console.error('Failed to log action:', error)
    }
  }

  const handleAddAdmin = async () => {
    if (!newAdmin.email || !newAdmin.password) return
    
    setAdminLoading(true)
    try {
      const res = await fetch('/api/admin-users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newAdmin)
      })
      
      if (res.ok) {
        const data = await res.json()
        setAdminUsers([data, ...adminUsers])
        setNewAdmin({ email: '', password: '', name: '' })
      } else {
        const error = await res.json()
        alert(error.error || 'Failed to create admin')
      }
    } catch (error) {
      console.error('Failed to create admin:', error)
    } finally {
      setAdminLoading(false)
    }
  }

  const handleDeleteAdmin = async (id: string) => {
    if (!confirm('Are you sure you want to delete this admin?')) return
    
    try {
      const res = await fetch(`/api/admin-users?id=${id}`, {
        method: 'DELETE'
      })
      
      if (res.ok) {
        setAdminUsers(adminUsers.filter(a => a.id !== id))
      }
    } catch (error) {
      console.error('Failed to delete admin:', error)
    }
  }

  const getFilteredMembers = (filter: string, memberList: GuildMember[]) => {
    if (filter === 'all') return memberList
    const category = classCategories.find(c => c.value === filter)
    if (!category || !category.classes) return memberList
    return memberList.filter(m => category.classes!.includes(m.class))
  }

  const filteredMembersForManagement = getFilteredMembers(memberClassFilter, members)
  const filteredMembersForAuction = members.filter(member => 
    auctionMemberSearch === '' || member.ign.toLowerCase().includes(auctionMemberSearch.toLowerCase())
  )

  const handleAddAnnouncement = async () => {
    if (!newAnnouncement.title || !newAnnouncement.content) return
    
    const announcement = await onAddAnnouncement(newAnnouncement)
    await logAction(
      `Created announcement: "${newAnnouncement.title}"`,
      'announcement',
      { announcementId: announcement.id, title: newAnnouncement.title }
    )
    setNewAnnouncement({ title: '', content: '', isPinned: false, isAdminOnly: false })
  }

  const handleAddEvent = async () => {
    if (!newEvent.title || !newEvent.date) return
    
    const event = await onAddEvent(newEvent)
    await logAction(
      `Created event: "${newEvent.title}"`,
      'event',
      { eventId: event.id, title: newEvent.title, date: newEvent.date }
    )
    setNewEvent({ title: '', description: '', date: '', type: 'Other', isAdminOnly: false })
  }

  const handleUpdateMemberPosition = async (memberId: string, position: GuildPosition) => {
    await onUpdateMember(memberId, { position })
  }

  const handleUpdateMemberClass = async (memberId: string, newClass: RoClass) => {
    await onUpdateMember(memberId, { class: newClass })
  }

  const handlePartyImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    // Validate file type
    if (!file.type.startsWith('image/')) {
      setUploadError('Please upload an image file')
      return
    }

    // Validate file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      setUploadError('Image too large. Max 10MB allowed.')
      return
    }

    setPartyLoading(true)
    setUploadError('')

    try {
      const formData = new FormData()
      formData.append('image', file)

      const res = await fetch('/api/parse-parties', {
        method: 'POST',
        body: formData
      })
      
      const data = await res.json()
      
      if (!res.ok) {
        throw new Error(data.error || 'Failed to parse image')
      }

      const parsedParties = data.parties || []
      const unmatchedMembers = data.unmatchedMembers || []
      
      if (parsedParties.length === 0) {
        setUploadError('No parties detected in image. Please ensure the image is clear and contains party data.')
        return
      }

      // Show warning for unmatched members
      if (unmatchedMembers.length > 0) {
        setUploadError(`Warning: ${unmatchedMembers.length} IGN(s) not found in member list: ${unmatchedMembers.join(', ')}`)
      }

      // Calculate stats for user feedback
      const totalMembers = parsedParties.reduce((sum: number, p: { members: string[] }) => sum + p.members.length, 0)
      
      // Delete existing parties from database before saving new ones
      await fetch('/api/parties', { method: 'DELETE' })
      
      // Save new parties to database
      const saveRes = await fetch('/api/parties', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          parties: parsedParties,
          auctionDate: partyDate
        })
      })

      if (!saveRes.ok) {
        throw new Error('Failed to save parties to database')
      }
      
      setParties(parsedParties)
      
      await logAction(
        `Uploaded party spreadsheet (${parsedParties.length} parties, ${totalMembers} members)`,
        'party_upload',
        { partyCount: parsedParties.length, memberCount: totalMembers }
      )
    } catch (error) {
      console.error('Upload error:', error)
      setUploadError(error instanceof Error ? error.message : 'Failed to process image')
    } finally {
      setPartyLoading(false)
      // Reset file input
      event.target.value = ''
    }
  }

  const handleSaveParties = async () => {
    if (parties.length === 0) return

    setPartyLoading(true)
    try {
      const res = await fetch('/api/parties', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          parties,
          auctionDate: partyDate
        })
      })

      if (!res.ok) {
        throw new Error('Failed to save parties')
      }

      await logAction(
        `Saved ${parties.length} parties for ${partyDate}`,
        'party_save',
        { partyCount: parties.length, auctionDate: partyDate }
      )

      setParties([])
      alert('Parties saved successfully!')
    } catch (error) {
      console.error('Save error:', error)
      setUploadError('Failed to save parties')
    } finally {
      setPartyLoading(false)
    }
  }

  const handleAssignParty = async (partyNumber: number, pages: number[]) => {
    const party = parties.find(p => p.partyNumber === partyNumber)
    if (!party) return

    // Find Feathers item
    const feathersItem = auctionItems.find(i => i.name === 'Feathers')
    if (!feathersItem) {
      alert('Feathers item not found. Please add it first.')
      return
    }

    try {
      await onAddAssignment({
        itemId: feathersItem.id,
        itemName: 'Feathers',
        partyName: `Party ${partyNumber}`,
        assignedBy: 'Admin',
        numbers: pages,
        auctionDate: partyDate,
        auctionType: partyAuctionType
      })

      await logAction(
        `Assigned Feathers to Party ${partyNumber} (${partyAuctionType})`,
        'auction_assignment',
        { partyNumber, pages, auctionDate: partyDate, auctionType: partyAuctionType }
      )
    } catch (error) {
      console.error('Assignment error:', error)
    }
  }

  const handleStartEditParty = (party: ParsedParty) => {
    setEditingParty(party.partyNumber)
    setEditPartyMembers(party.members.join(', '))
    setEditPartyPages(party.pages?.join(', ') || '')
  }

  const handleSaveEditParty = (partyNumber: number) => {
    setParties(prev => prev.map(p => {
      if (p.partyNumber === partyNumber) {
        return {
          ...p,
          members: editPartyMembers.split(',').map(m => m.trim()).filter(m => m),
          pages: editPartyPages.split(',').map(n => parseInt(n.trim())).filter(n => !isNaN(n))
        }
      }
      return p
    }))
    setEditingParty(null)
    setEditPartyMembers('')
    setEditPartyPages('')
  }

  const handleAssignPartiesToAuction = async () => {
    // Find Feathers item
    const feathersItem = auctionItems.find(i => i.name === 'Feathers')
    if (!feathersItem) {
      setUploadError('Feathers item not found. Please add it in the Auction tab first.')
      return
    }

    if (parties.length === 0) {
      setUploadError('No parties to assign.')
      return
    }

    setPartyLoading(true)
    setUploadError('')
    
    try {
      let successCount = 0
      for (const party of parties) {
        try {
          await onAddAssignment({
            itemId: feathersItem.id,
            itemName: 'Feathers',
            memberIgn: `Party ${party.partyNumber}`,
            memberClass: 'Party',
            partyName: `Party ${party.partyNumber}`,
            partyMembers: party.members,
            assignedBy: 'Admin',
            numbers: party.pages || [],
            auctionDate: partyDate,
            auctionType: partyAssignAuctionType
          })
          successCount++
        } catch (err) {
          console.error(`Failed to assign party ${party.partyNumber}:`, err)
        }
      }

      if (successCount > 0) {
        await logAction(
          `Assigned ${successCount} parties to ${partyAssignAuctionType} (${partyDate})`,
          'auction_assignment',
          { partyCount: successCount, auctionDate: partyDate, auctionType: partyAssignAuctionType }
        )
        alert(`Successfully assigned ${successCount} of ${parties.length} parties to ${partyAssignAuctionType}!`)
      } else {
        setUploadError('Failed to assign any parties. Check console for details.')
      }
    } catch (error) {
      console.error('Assignment error:', error)
      setUploadError(error instanceof Error ? error.message : 'Failed to assign parties to auction')
    } finally {
      setPartyLoading(false)
    }
  }

  const handleCancelEditParty = () => {
    setEditingParty(null)
    setEditPartyMembers('')
    setEditPartyPages('')
  }

  const handleDeleteParty = async (partyNumber: number, partyId?: string) => {
    if (partyId) {
      // Delete from database
      await fetch(`/api/parties?id=${partyId}`, { method: 'DELETE' })
    }
    setParties(prev => prev.filter(p => p.partyNumber !== partyNumber))
  }

  const handleAddNewParty = () => {
    const maxPartyNumber = parties.length > 0 ? Math.max(...parties.map(p => p.partyNumber)) : 0
    setParties(prev => [...prev, { partyNumber: maxPartyNumber + 1, members: [], pages: [] }])
  }

  const handleAddMember = async () => {
    if (!newMember.ign.trim()) return
    
    await onAddMember({
      ign: newMember.ign.trim(),
      class: newMember.class,
      level: 99,
      rank: 'Member',
      position: newMember.position,
      guildPoints: 0,
      isOnline: false
    })
    setNewMember({ ign: '', class: 'Lord Knight', position: 'Elite' })
  }

  const handleAssignItem = async () => {
    if (!selectedItemId || !selectedMemberId) return
    
    const item = auctionItems.find(i => i.id === selectedItemId)
    const member = members.find(m => m.id === selectedMemberId)
    
    if (!item || !member) return
    
    // Parse numbers from comma-separated string
    const numbers = assignmentNumbers
      .split(',')
      .map(n => parseInt(n.trim(), 10))
      .filter(n => !isNaN(n))
    
    const assignment = await onAddAssignment({
      itemId: item.id,
      itemName: item.name,
      memberId: member.id,
      memberIgn: member.ign,
      memberClass: member.class,
      assignedBy: 'Admin',
      numbers,
      auctionDate,
      auctionType
    })
    await logAction(
      `Assigned "${item.name}" to ${member.ign}`,
      'auction_assignment',
      { 
        assignmentId: assignment.id, 
        itemName: item.name, 
        memberIgn: member.ign,
        auctionType,
        auctionDate,
        numbers 
      }
    )
    setSelectedMemberId('')
    setAssignmentNumbers('')
  }

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm">
      <div className="fixed inset-y-0 right-0 w-full max-w-2xl bg-card border-l border-border shadow-xl overflow-y-auto">
        <div className="sticky top-0 z-10 bg-card border-b border-border p-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-primary" />
            <h2 className="text-lg font-bold text-primary">Admin Panel</h2>
          </div>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="h-5 w-5" />
          </Button>
        </div>

        <div className="p-4">
          <Tabs defaultValue="auction">
            <TabsList className="grid w-full grid-cols-7">
              <TabsTrigger value="auction" className="flex items-center gap-1">
                <Package className="h-4 w-4" />
                <span className="hidden sm:inline">Auction</span>
              </TabsTrigger>
              <TabsTrigger value="feathers" className="flex items-center gap-1">
                <Feather className="h-4 w-4" />
                <span className="hidden sm:inline">Feathers</span>
              </TabsTrigger>
              <TabsTrigger value="announcements" className="flex items-center gap-1">
                <Megaphone className="h-4 w-4" />
                <span className="hidden sm:inline">News</span>
              </TabsTrigger>
              <TabsTrigger value="events" className="flex items-center gap-1">
                <Calendar className="h-4 w-4" />
                <span className="hidden sm:inline">Events</span>
              </TabsTrigger>
              <TabsTrigger value="members" className="flex items-center gap-1">
                <Users className="h-4 w-4" />
                <span className="hidden sm:inline">Members</span>
              </TabsTrigger>
              <TabsTrigger value="admins" className="flex items-center gap-1">
                <UserCog className="h-4 w-4" />
                <span className="hidden sm:inline">Admins</span>
              </TabsTrigger>
              <TabsTrigger value="logs" className="flex items-center gap-1">
                <History className="h-4 w-4" />
                <span className="hidden sm:inline">Logs</span>
              </TabsTrigger>
            </TabsList>

            {/* Auction Tab */}
            <TabsContent value="auction" className="space-y-4 mt-4">
              <Card className="ro-border">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm flex items-center gap-2">
                    <Plus className="h-4 w-4" />
                    Assign Item to Member
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-2">
                      <Label>Auction Type</Label>
                      <Select value={auctionType} onValueChange={(v) => setAuctionType(v as 'Guild League' | 'League Prizes' | 'Emperium Overrun')}>
                        <SelectTrigger className="bg-input">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Guild League">Guild League</SelectItem>
                          <SelectItem value="League Prizes">League Prizes</SelectItem>
                          <SelectItem value="Emperium Overrun">Emperium Overrun</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Auction Date</Label>
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button
                            variant="outline"
                            className="w-full justify-start text-left font-normal bg-input"
                          >
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            {auctionDate ? format(parseISO(auctionDate), 'PPP') : 'Pick a date'}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <Calendar
                            mode="single"
                            selected={auctionDate ? parseISO(auctionDate) : undefined}
                            onSelect={(date) => date && setAuctionDate(format(date, 'yyyy-MM-dd'))}
                            initialFocus
                          />
                        </PopoverContent>
                      </Popover>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Item</Label>
                    <Select value={selectedItemId} onValueChange={setSelectedItemId}>
                      <SelectTrigger className="bg-input">
                        <SelectValue placeholder="Select item" />
                      </SelectTrigger>
                      <SelectContent>
                        {auctionItems.map((item) => (
                          <SelectItem key={item.id} value={item.id}>
                            {item.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div className="space-y-2">
                    <Label>Search Member</Label>
                    <Input 
                      value={auctionMemberSearch}
                      onChange={(e) => setAuctionMemberSearch(e.target.value)}
                      placeholder="Type to search by IGN..."
                      className="bg-input"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Assign to Member ({filteredMembersForAuction.length} found)</Label>
                    <Select value={selectedMemberId} onValueChange={setSelectedMemberId}>
                      <SelectTrigger className="bg-input">
                        <SelectValue placeholder="Select member" />
                      </SelectTrigger>
                      <SelectContent className="max-h-60">
                        {filteredMembersForAuction.map((member) => (
                          <SelectItem key={member.id} value={member.id}>
                            {member.ign} ({member.class})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div className="space-y-2">
                    <Label>Numbers (comma separated)</Label>
                    <Input 
                      value={assignmentNumbers}
                      onChange={(e) => setAssignmentNumbers(e.target.value)}
                      placeholder="e.g. 1, 5, 12"
                      className="bg-input font-mono"
                    />
                    <p className="text-xs text-muted-foreground">Enter the assigned numbers, separated by commas</p>
                  </div>
                  
                  <Button onClick={handleAssignItem} className="w-full bg-primary text-primary-foreground">
                    <Plus className="mr-2 h-4 w-4" />
                    Assign Item
                  </Button>
                </CardContent>
              </Card>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-medium text-muted-foreground">Current Assignments</h3>
                  <div className="flex gap-1">
                    <Button
                      size="sm"
                      variant={assignmentFilterType === 'all' ? 'default' : 'outline'}
                      onClick={() => setAssignmentFilterType('all')}
                      className="h-7 text-xs px-2"
                    >
                      All
                    </Button>
                    <Button
                      size="sm"
                      variant={assignmentFilterType === 'Guild League' ? 'default' : 'outline'}
                      onClick={() => setAssignmentFilterType('Guild League')}
                      className="h-7 text-xs px-2"
                    >
                      Guild League
                    </Button>
                    <Button
                      size="sm"
                      variant={assignmentFilterType === 'League Prizes' ? 'default' : 'outline'}
                      onClick={() => setAssignmentFilterType('League Prizes')}
                      className="h-7 text-xs px-2"
                    >
                      League Prizes
                    </Button>
                    <Button
                      size="sm"
                      variant={assignmentFilterType === 'Emperium Overrun' ? 'default' : 'outline'}
                      onClick={() => setAssignmentFilterType('Emperium Overrun')}
                      className="h-7 text-xs px-2"
                    >
                      Emperium
                    </Button>
                  </div>
                </div>
                
                {/* Item Filter Tabs */}
                <div className="flex gap-1 flex-wrap">
                  <Button
                    size="sm"
                    variant={assignmentFilterItem === 'all' ? 'default' : 'outline'}
                    onClick={() => setAssignmentFilterItem('all')}
                    className="h-6 text-xs px-2"
                  >
                    All Items
                  </Button>
                  {auctionItems.map(item => (
                    <Button
                      key={item.id}
                      size="sm"
                      variant={assignmentFilterItem === item.id ? 'default' : 'outline'}
                      onClick={() => setAssignmentFilterItem(item.id)}
                      className="h-6 text-xs px-2"
                    >
                      {item.name}
                    </Button>
                  ))}
                </div>

                {/* Search */}
                <Input
                  placeholder="Search by party name or IGN..."
                  value={assignmentSearch}
                  onChange={(e) => setAssignmentSearch(e.target.value)}
                  className="bg-input text-sm h-8"
                />

                {auctionAssignments.filter(a => {
                  const matchesType = assignmentFilterType === 'all' || a.auctionType === assignmentFilterType
                  const matchesItem = assignmentFilterItem === 'all' || a.itemId === assignmentFilterItem
                  const searchLower = assignmentSearch.toLowerCase()
                  const matchesSearch = !assignmentSearch || 
                    (a.partyName?.toLowerCase().includes(searchLower)) ||
                    (a.memberIgn?.toLowerCase().includes(searchLower)) ||
                    (a.partyMembers?.some(m => m.toLowerCase().includes(searchLower)))
                  return matchesType && matchesItem && matchesSearch
                }).length === 0 ? (
                  <p className="text-xs text-muted-foreground text-center py-4">No assignments yet</p>
                ) : (
                  <div className="space-y-2 max-h-[400px] overflow-y-auto">
                    {auctionAssignments
                      .filter(a => {
                        const matchesType = assignmentFilterType === 'all' || a.auctionType === assignmentFilterType
                        const matchesItem = assignmentFilterItem === 'all' || a.itemId === assignmentFilterItem
                        const searchLower = assignmentSearch.toLowerCase()
                        const matchesSearch = !assignmentSearch || 
                          (a.partyName?.toLowerCase().includes(searchLower)) ||
                          (a.memberIgn?.toLowerCase().includes(searchLower)) ||
                          (a.partyMembers?.some(m => m.toLowerCase().includes(searchLower)))
                        return matchesType && matchesItem && matchesSearch
                      })
                      .map((assignment) => (
                      <Card key={assignment.id} className="bg-secondary/30">
                        <CardContent className="p-3">
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-1 flex-wrap">
                                <span className="font-medium text-sm text-primary">{assignment.itemName}</span>
                                <Badge 
                                  variant="outline" 
                                  className={`text-xs ${
                                    assignment.auctionType === 'Guild League' 
                                      ? 'bg-ro-gold/20 text-ro-gold border-ro-gold/30'
                                      : assignment.auctionType === 'League Prizes'
                                        ? 'bg-ro-purple/20 text-ro-purple border-ro-purple/30'
                                        : 'bg-ro-pink/20 text-ro-pink border-ro-pink/30'
                                  }`}
                                >
                                  {assignment.auctionType}
                                </Badge>
                                {assignment.auctionDate && (
                                  <Badge variant="outline" className="text-xs">
                                    {formatDate(assignment.auctionDate)}
                                  </Badge>
                                )}
                              </div>
                              <div className="flex items-center gap-2 flex-wrap">
                                {assignment.partyName ? (
                                  <>
                                    <span className="text-sm font-medium">{assignment.partyName}</span>
                                    {assignment.partyMembers && assignment.partyMembers.length > 0 && (
                                      <div className="flex gap-1 flex-wrap">
                                        {assignment.partyMembers.map((ign, idx) => (
                                          <Badge key={idx} variant="outline" className="text-xs bg-primary/10">
                                            {ign}
                                          </Badge>
                                        ))}
                                      </div>
                                    )}
                                  </>
                                ) : (
                                  <>
                                    <span className="text-sm">{assignment.memberIgn}</span>
                                    {assignment.memberClass && (
                                      <Badge variant="outline" className={`text-xs ${classColors[assignment.memberClass] || classColors['Unknown']}`}>
                                        {assignment.memberClass}
                                      </Badge>
                                    )}
                                  </>
                                )}
                              </div>
                              {assignment.numbers && assignment.numbers.length > 0 && (
                                <div className="flex items-center gap-1.5 mt-2">
                                  <span className="text-xs text-muted-foreground">
                                    {assignment.itemName === 'Feathers' ? 'Page No.' : 'No.'}
                                  </span>
                                  {assignment.numbers.map((num, idx) => (
                                    <Badge 
                                      key={idx} 
                                      variant="outline" 
                                      className="text-xs bg-primary/10 text-primary border-primary/30 font-mono px-2"
                                    >
                                      {num}
                                    </Badge>
                                  ))}
                                </div>
                              )}
                              <p className="text-xs text-muted-foreground mt-1">
                                Assigned by {assignment.assignedBy}
                              </p>
                            </div>
                            <Button 
                              variant="ghost" 
                              size="icon"
                              onClick={() => onDeleteAssignment(assignment.id)}
                              className="text-destructive hover:text-destructive"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </div>
            </TabsContent>

            {/* Feathers/Party Tab */}
            <TabsContent value="feathers" className="space-y-4 mt-4">
              <Card className="ro-border">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm flex items-center gap-2">
                    <Upload className="h-4 w-4" />
                    Upload Party Spreadsheet
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label>Auction Date</Label>
                    <Input 
                      type="date"
                      value={partyDate}
                      onChange={(e) => setPartyDate(e.target.value)}
                      className="bg-input"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Upload Screenshot</Label>
                    <div className="flex items-center gap-2">
                      <Input 
                        type="file"
                        accept="image/*"
                        onChange={handlePartyImageUpload}
                        disabled={partyLoading}
                        className="bg-input"
                      />
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Upload a screenshot of the party spreadsheet - AI will auto-detect parties and assign to auction
                    </p>
                  </div>

                  {uploadError && (
                    <p className="text-sm text-destructive">{uploadError}</p>
                  )}

                  {partyLoading && (
                    <p className="text-sm text-muted-foreground">Processing image with AI...</p>
                  )}

                  <Button 
                    variant="outline"
                    onClick={handleAddNewParty}
                    className="w-full"
                  >
                    <Plus className="mr-2 h-4 w-4" />
                    Add Party Manually
                  </Button>
                </CardContent>
              </Card>

              {/* Feather Parties Display */}
              <Card className="ro-border">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-sm flex items-center gap-2">
                      <Users className="h-4 w-4" />
                      Feather Parties ({parties.length})
                    </CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  {parties.length === 0 ? (
                    <p className="text-sm text-muted-foreground text-center py-4">
                      No parties yet. Upload a spreadsheet screenshot or add parties manually.
                    </p>
                  ) : (
                    <>
                      <div className="grid gap-3 max-h-[400px] overflow-y-auto">
                        {parties.map((party) => (
                        <div 
                          key={party.partyNumber}
                          className="p-3 rounded-lg bg-secondary/30 border border-border"
                        >
                          {editingParty === party.partyNumber ? (
                            // Edit Mode
                            <div className="space-y-3">
                              <div className="flex items-center justify-between">
                                <h4 className="font-semibold text-sm text-primary">
                                  Party {party.partyNumber}
                                </h4>
                                <div className="flex gap-1">
                                  <Button
                                    size="sm"
                                    variant="ghost"
                                    onClick={() => handleSaveEditParty(party.partyNumber)}
                                    className="h-7 px-2 text-xs"
                                  >
                                    Save
                                  </Button>
                                  <Button
                                    size="sm"
                                    variant="ghost"
                                    onClick={handleCancelEditParty}
                                    className="h-7 px-2 text-xs text-muted-foreground"
                                  >
                                    Cancel
                                  </Button>
                                </div>
                              </div>
                              <div className="space-y-2">
                                <Label className="text-xs">Members (comma separated)</Label>
                                <Input 
                                  value={editPartyMembers}
                                  onChange={(e) => setEditPartyMembers(e.target.value)}
                                  placeholder="IGN1, IGN2, IGN3..."
                                  className="bg-input text-xs"
                                />
                              </div>
                              <div className="space-y-2">
                                <Label className="text-xs">Page Numbers (comma separated)</Label>
                                <Input 
                                  value={editPartyPages}
                                  onChange={(e) => setEditPartyPages(e.target.value)}
                                  placeholder="1, 2, 3..."
                                  className="bg-input text-xs font-mono"
                                />
                              </div>
                            </div>
                          ) : (
                            // View Mode
                            <>
                              <div className="flex items-center justify-between mb-2">
                                <h4 className="font-semibold text-sm text-primary">
                                  Party {party.partyNumber}
                                </h4>
                                <div className="flex items-center gap-2">
                                  {party.pages && party.pages.length > 0 && (
                                    <div className="flex items-center gap-1">
                                      <span className="text-xs text-muted-foreground">Pages:</span>
                                      {party.pages.map(p => (
                                        <Badge key={p} variant="outline" className="text-xs font-mono">
                                          {p}
                                        </Badge>
                                      ))}
                                    </div>
                                  )}
                                  <Button
                                    size="sm"
                                    variant="ghost"
                                    onClick={() => handleStartEditParty(party)}
                                    className="h-6 px-2 text-xs"
                                  >
                                    Edit
                                  </Button>
                                  <Button
                                    size="sm"
                                    variant="ghost"
                                    onClick={() => handleDeleteParty(party.partyNumber, party.id)}
                                    className="h-6 px-2 text-xs text-destructive hover:text-destructive"
                                  >
                                    <Trash2 className="h-3 w-3" />
                                  </Button>
                                </div>
                              </div>
                              <div className="flex flex-wrap gap-1">
                                {party.members.length > 0 ? (
                                  party.members.map((ign, idx) => (
                                    <Badge 
                                      key={idx} 
                                      variant="outline" 
                                      className="text-xs bg-primary/10"
                                    >
                                      {ign}
                                    </Badge>
                                  ))
                                ) : (
                                  <span className="text-xs text-muted-foreground italic">No members - click Edit to add</span>
                                )}
                              </div>
                            </>
                          )}
                        </div>
                      ))}
                    </div>

                    {parties.length > 0 && (
                      <div className="space-y-3 pt-2 border-t border-border">
                        <div className="space-y-2">
                          <Label className="text-xs">Assign to Auction Type</Label>
                          <div className="flex gap-1">
                            <Button
                              size="sm"
                              variant={partyAssignAuctionType === 'Guild League' ? 'default' : 'outline'}
                              onClick={() => setPartyAssignAuctionType('Guild League')}
                              className="flex-1 text-xs h-8"
                            >
                              Guild League
                            </Button>
                            <Button
                              size="sm"
                              variant={partyAssignAuctionType === 'League Prizes' ? 'default' : 'outline'}
                              onClick={() => setPartyAssignAuctionType('League Prizes')}
                              className="flex-1 text-xs h-8"
                            >
                              League Prizes
                            </Button>
                            <Button
                              size="sm"
                              variant={partyAssignAuctionType === 'Emperium Overrun' ? 'default' : 'outline'}
                              onClick={() => setPartyAssignAuctionType('Emperium Overrun')}
                              className="flex-1 text-xs h-8"
                            >
                              Emperium
                            </Button>
                          </div>
                        </div>
                        <Button 
                          onClick={handleAssignPartiesToAuction}
                          disabled={partyLoading}
                          className="w-full"
                        >
                          Assign All Parties to {partyAssignAuctionType}
                        </Button>
                        <div className="flex gap-2">
                          <Button 
                            onClick={handleSaveParties}
                            disabled={partyLoading}
                            variant="outline"
                            className="flex-1"
                          >
                            Save Changes
                          </Button>
                          <Button 
                            onClick={async () => {
                              await fetch('/api/parties', { method: 'DELETE' })
                              setParties([])
                            }}
                            variant="ghost"
                            className="text-muted-foreground"
                          >
                            Clear All
                          </Button>
                        </div>
                      </div>
                    )}
                    </>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* Announcements Tab */}
            <TabsContent value="announcements" className="space-y-4 mt-4">
              <Card className="ro-border">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm flex items-center gap-2">
                    <Plus className="h-4 w-4" />
                    New Announcement
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="space-y-2">
                    <Label>Title</Label>
                    <Input 
                      value={newAnnouncement.title}
                      onChange={(e) => setNewAnnouncement(prev => ({ ...prev, title: e.target.value }))}
                      placeholder="Announcement title"
                      className="bg-input"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Content</Label>
                    <Textarea 
                      value={newAnnouncement.content}
                      onChange={(e) => setNewAnnouncement(prev => ({ ...prev, content: e.target.value }))}
                      placeholder="Announcement content"
                      className="bg-input min-h-[80px]"
                    />
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2">
                      <Switch 
                        checked={newAnnouncement.isPinned}
                        onCheckedChange={(checked) => setNewAnnouncement(prev => ({ ...prev, isPinned: checked }))}
                      />
                      <Label className="text-sm">Pinned</Label>
                    </div>
                    <div className="flex items-center gap-2">
                      <Switch 
                        checked={newAnnouncement.isAdminOnly}
                        onCheckedChange={(checked) => setNewAnnouncement(prev => ({ ...prev, isAdminOnly: checked }))}
                      />
                      <Label className="text-sm">Admin Only</Label>
                    </div>
                  </div>
                  <Button onClick={handleAddAnnouncement} className="w-full bg-primary text-primary-foreground">
                    <Plus className="mr-2 h-4 w-4" />
                    Add Announcement
                  </Button>
                </CardContent>
              </Card>

              <div className="space-y-2">
                <h3 className="text-sm font-medium text-muted-foreground">Existing Announcements</h3>
                {announcements.map((announcement) => (
                  <Card key={announcement.id} className="bg-secondary/30">
                    <CardContent className="p-3">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-medium text-sm">{announcement.title}</span>
                            {announcement.isPinned && (
                              <Badge variant="outline" className="text-xs bg-primary/10 text-primary border-primary/30">Pinned</Badge>
                            )}
                          </div>
                          <p className="text-xs text-muted-foreground line-clamp-2">{announcement.content}</p>
                        </div>
                        <Button 
                          variant="ghost" 
                          size="icon"
                          onClick={() => onDeleteAnnouncement(announcement.id)}
                          className="text-destructive hover:text-destructive"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>

            {/* Events Tab */}
            <TabsContent value="events" className="space-y-4 mt-4">
              <Card className="ro-border">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm flex items-center gap-2">
                    <Plus className="h-4 w-4" />
                    New Event
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="space-y-2">
                    <Label>Title</Label>
                    <Input 
                      value={newEvent.title}
                      onChange={(e) => setNewEvent(prev => ({ ...prev, title: e.target.value }))}
                      placeholder="Event title"
                      className="bg-input"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Description</Label>
                    <Textarea 
                      value={newEvent.description}
                      onChange={(e) => setNewEvent(prev => ({ ...prev, description: e.target.value }))}
                      placeholder="Event description"
                      className="bg-input min-h-[60px]"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-2">
                      <Label>Date & Time</Label>
                      <Input 
                        type="datetime-local"
                        value={newEvent.date}
                        onChange={(e) => setNewEvent(prev => ({ ...prev, date: e.target.value }))}
                        className="bg-input"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Type</Label>
                      <Select 
                        value={newEvent.type} 
                        onValueChange={(value) => setNewEvent(prev => ({ ...prev, type: value as GuildEvent['type'] }))}
                      >
                        <SelectTrigger className="bg-input">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="WoE">WoE</SelectItem>
                          <SelectItem value="MVP Hunt">MVP Hunt</SelectItem>
                          <SelectItem value="Guild Meeting">Guild Meeting</SelectItem>
                          <SelectItem value="Dungeon Run">Dungeon Run</SelectItem>
                          <SelectItem value="Other">Other</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <Button onClick={handleAddEvent} className="w-full bg-primary text-primary-foreground">
                    <Plus className="mr-2 h-4 w-4" />
                    Add Event
                  </Button>
                </CardContent>
              </Card>

              <div className="space-y-2">
                <h3 className="text-sm font-medium text-muted-foreground">Upcoming Events</h3>
                {events.map((event) => (
                  <Card key={event.id} className="bg-secondary/30">
                    <CardContent className="p-3">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-medium text-sm">{event.title}</span>
                            <Badge variant="outline" className="text-xs">{event.type}</Badge>
                          </div>
                          <p className="text-xs text-muted-foreground">{event.date}</p>
                        </div>
                        <Button 
                          variant="ghost" 
                          size="icon"
                          onClick={() => onDeleteEvent(event.id)}
                          className="text-destructive hover:text-destructive"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>

            {/* Members Tab */}
            <TabsContent value="members" className="space-y-4 mt-4">
              {/* Add Member Form */}
              <Card className="ro-border">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm flex items-center gap-2">
                    <Plus className="h-4 w-4" />
                    Add New Member
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="space-y-2">
                    <Label>IGN (In-Game Name)</Label>
                    <Input 
                      value={newMember.ign}
                      onChange={(e) => setNewMember(prev => ({ ...prev, ign: e.target.value }))}
                      placeholder="Enter character name"
                      className="bg-input"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-2">
                      <Label>Class</Label>
                      <Select 
                        value={newMember.class} 
                        onValueChange={(value) => setNewMember(prev => ({ ...prev, class: value as RoClass }))}
                      >
                        <SelectTrigger className="bg-input">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {transClasses.map((cls) => (
                            <SelectItem key={cls} value={cls}>
                              {cls}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Position</Label>
                      <Select 
                        value={newMember.position} 
                        onValueChange={(value) => setNewMember(prev => ({ ...prev, position: value as GuildPosition }))}
                      >
                        <SelectTrigger className="bg-input">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {positions.map((pos) => (
                            <SelectItem key={pos} value={pos}>
                              {pos}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <Button onClick={handleAddMember} className="w-full bg-primary text-primary-foreground">
                    <Plus className="mr-2 h-4 w-4" />
                    Add Member
                  </Button>
                </CardContent>
              </Card>

              {/* Member List */}
              <Card className="ro-border">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm">Member Management</CardTitle>
                  <p className="text-xs text-muted-foreground">Update positions or remove members</p>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="space-y-2">
                    <Label>Filter by Class</Label>
                    <Select value={memberClassFilter} onValueChange={setMemberClassFilter}>
                      <SelectTrigger className="bg-input">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {classCategories.map((cat) => (
                          <SelectItem key={cat.value} value={cat.value}>
                            {cat.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div className="space-y-2 max-h-[400px] overflow-y-auto">
                    {filteredMembersForManagement.map((member) => (
                      <div 
                        key={member.id}
                        className="flex flex-col sm:flex-row sm:items-center justify-between p-3 rounded-lg bg-secondary/30 border border-border gap-2"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <div className={`w-2 h-2 rounded-full flex-shrink-0 ${member.isOnline ? 'bg-ro-green' : 'bg-muted'}`} />
                          <span className="text-sm font-medium">{member.ign}</span>
                        </div>
                        <div className="flex items-center gap-2 flex-shrink-0 flex-wrap">
                          <Select 
                            value={member.class}
                            onValueChange={(value) => handleUpdateMemberClass(member.id, value as RoClass)}
                          >
                            <SelectTrigger className="w-32 h-8 text-xs bg-input">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent className="max-h-60">
                              {transClasses.map((cls) => (
                                <SelectItem key={cls} value={cls} className="text-xs">
                                  {cls}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <Select 
                            value={member.position}
                            onValueChange={(value) => handleUpdateMemberPosition(member.id, value as GuildPosition)}
                          >
                            <SelectTrigger className="w-20 h-8 text-xs bg-input">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {positions.map((position) => (
                                <SelectItem key={position} value={position} className="text-xs">
                                  {position}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <Button 
                            variant="ghost" 
                            size="icon"
                            onClick={() => onDeleteMember(member.id)}
                            className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                  
                  <p className="text-xs text-muted-foreground text-center">
                    Showing {filteredMembersForManagement.length} of {members.length} members
                  </p>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Admins Tab */}
            <TabsContent value="admins" className="space-y-4 mt-4">
              <Card className="ro-border">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm flex items-center gap-2">
                    <Plus className="h-4 w-4" />
                    Add New Admin
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="space-y-2">
                    <Label>Email</Label>
                    <Input 
                      type="email"
                      value={newAdmin.email}
                      onChange={(e) => setNewAdmin(prev => ({ ...prev, email: e.target.value }))}
                      placeholder="admin@example.com"
                      className="bg-input"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Password</Label>
                    <Input 
                      type="password"
                      value={newAdmin.password}
                      onChange={(e) => setNewAdmin(prev => ({ ...prev, password: e.target.value }))}
                      placeholder="Enter password"
                      className="bg-input"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Name (optional)</Label>
                    <Input 
                      value={newAdmin.name}
                      onChange={(e) => setNewAdmin(prev => ({ ...prev, name: e.target.value }))}
                      placeholder="Display name"
                      className="bg-input"
                    />
                  </div>
                  <Button 
                    onClick={handleAddAdmin} 
                    className="w-full bg-primary text-primary-foreground"
                    disabled={adminLoading}
                  >
                    <Plus className="mr-2 h-4 w-4" />
                    {adminLoading ? 'Creating...' : 'Add Admin'}
                  </Button>
                </CardContent>
              </Card>

              <div className="space-y-2">
                <h3 className="text-sm font-medium text-muted-foreground">Admin Users ({adminUsers.length})</h3>
                {adminUsers.length === 0 ? (
                  <p className="text-xs text-muted-foreground text-center py-4">No admin users yet</p>
                ) : (
                  adminUsers.map((admin) => (
                    <Card key={admin.id} className="bg-secondary/30">
                      <CardContent className="p-3">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <span className="font-medium text-sm">{admin.email}</span>
                              {admin.is_active ? (
                                <Badge variant="outline" className="text-xs bg-ro-green/20 text-ro-green border-ro-green/30">Active</Badge>
                              ) : (
                                <Badge variant="outline" className="text-xs bg-muted text-muted-foreground">Inactive</Badge>
                              )}
                            </div>
                            {admin.name && (
                              <p className="text-xs text-muted-foreground">{admin.name}</p>
                            )}
                          </div>
                          <Button 
                            variant="ghost" 
                            size="icon"
                            onClick={() => handleDeleteAdmin(admin.id)}
                            className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))
                )}
              </div>
            </TabsContent>

            {/* Logs Tab */}
            <TabsContent value="logs" className="space-y-4 mt-4">
              <Card className="ro-border">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm flex items-center gap-2">
                    <History className="h-4 w-4" />
                    Activity Logs
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {logsLoading ? (
                    <p className="text-sm text-muted-foreground text-center py-4">Loading logs...</p>
                  ) : adminLogs.length === 0 ? (
                    <p className="text-sm text-muted-foreground text-center py-4">No activity logs yet</p>
                  ) : (
                    <div className="space-y-2 max-h-[500px] overflow-y-auto">
                      {adminLogs.map((log) => (
                        <div 
                          key={log.id}
                          className="p-3 rounded-lg bg-secondary/30 border border-border"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex-1">
                              <p className="text-sm font-medium">{log.action}</p>
                              <div className="flex items-center gap-2 mt-1">
                                <Badge 
                                  variant="outline" 
                                  className={`text-xs ${
                                    log.actionType === 'auction_assignment' 
                                      ? 'bg-ro-gold/20 text-ro-gold border-ro-gold/30'
                                      : log.actionType === 'announcement'
                                        ? 'bg-ro-pink/20 text-ro-pink border-ro-pink/30'
                                        : log.actionType === 'event'
                                          ? 'bg-ro-purple/20 text-ro-purple border-ro-purple/30'
                                          : 'bg-muted text-muted-foreground'
                                  }`}
                                >
                                  {log.actionType === 'auction_assignment' ? 'Auction' : 
                                   log.actionType === 'announcement' ? 'News' : 
                                   log.actionType === 'event' ? 'Event' : log.actionType}
                                </Badge>
                                <span className="text-xs text-muted-foreground">
                                  by {log.adminName || log.adminEmail}
                                </span>
                              </div>
                            </div>
                            <span className="text-xs text-muted-foreground whitespace-nowrap">
                              {formatDateTime(log.createdAt)}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  )
}
