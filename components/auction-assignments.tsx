'use client'

import { useMemo, useState } from 'react'
import { Package, Scroll, Calendar, HelpCircle, X, Trophy, Award, Search, ChevronDown, Shield, Users } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { formatDate } from '@/lib/date-utils'
import type { AuctionAssignment, AuctionType } from '@/lib/types'
import Image from 'next/image'

interface AuctionAssignmentsProps {
  assignments: AuctionAssignment[]
  items?: { id: string; name: string; imageUrl?: string }[]
}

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

export function AuctionAssignments({ assignments, items = [] }: AuctionAssignmentsProps) {
  const [searchQuery, setSearchQuery] = useState('')

  // Get unique item names for filter - include all items from props
  const uniqueItems = useMemo(() => {
    const itemNames = new Set(items.map(i => i.name))
    // Also include any items from assignments that might not be in the items list
    assignments.forEach(a => itemNames.add(a.itemName))
    return Array.from(itemNames)
  }, [items, assignments])

  // Filter assignments by search query
  const filteredAssignments = useMemo(() => {
    if (!searchQuery.trim()) return assignments
    const query = searchQuery.toLowerCase()
    return assignments.filter(a => 
      (a.memberIgn?.toLowerCase().includes(query)) ||
      (a.partyName?.toLowerCase().includes(query)) ||
      a.itemName.toLowerCase().includes(query) ||
      (a.partyMembers?.some(m => m.toLowerCase().includes(query)))
    )
  }, [assignments, searchQuery])

  // Separate assignments by auction type
  const guildLeagueAssignments = useMemo(() => 
    filteredAssignments.filter(a => a.auctionType === 'Guild League' || !a.auctionType),
    [filteredAssignments]
  )
  
  const leaguePrizesAssignments = useMemo(() => 
    filteredAssignments.filter(a => a.auctionType === 'League Prizes'),
    [filteredAssignments]
  )

  const emperiumOverrunAssignments = useMemo(() => 
    filteredAssignments.filter(a => a.auctionType === 'Emperium Overrun'),
    [filteredAssignments]
  )

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <h2 className="text-lg font-semibold text-ro-pink flex items-center gap-2">
          <Package className="h-5 w-5" />
          Auction Assignments
        </h2>
        {/* Search Bar */}
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-primary" />
          <Input 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by IGN, party or item..."
            className="pl-9 bg-input ro-border"
          />
        </div>
      </div>

      {/* Search Results Count */}
      {searchQuery && (
        <p className="text-sm text-muted-foreground">
          Found {filteredAssignments.length} assignment{filteredAssignments.length !== 1 ? 's' : ''} matching &quot;{searchQuery}&quot;
        </p>
      )}

      {/* Three Column Layout */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {/* Guild League Column */}
        <AuctionColumn 
          title="Guild League"
          icon={<Trophy className="h-5 w-5" />}
          assignments={guildLeagueAssignments}
          colorClass="text-ro-gold"
          uniqueItems={uniqueItems}
        />
        
        {/* League Prizes Column */}
        <AuctionColumn 
          title="League Prizes"
          icon={<Award className="h-5 w-5" />}
          assignments={leaguePrizesAssignments}
          colorClass="text-ro-gold"
          uniqueItems={uniqueItems}
        />

        {/* Emperium Overrun Column */}
        <AuctionColumn 
          title="Emperium Overrun"
          icon={<Shield className="h-5 w-5" />}
          assignments={emperiumOverrunAssignments}
          colorClass="text-ro-purple"
          uniqueItems={uniqueItems}
        />
      </div>
    </div>
  )
}

interface AuctionColumnProps {
  title: string
  icon: React.ReactNode
  assignments: AuctionAssignment[]
  colorClass: string
  uniqueItems: string[]
}

function AuctionColumn({ title, icon, assignments, colorClass, uniqueItems }: AuctionColumnProps) {
  const [itemFilter, setItemFilter] = useState<string>('all')

  // Filter by selected item
  const filteredByItem = useMemo(() => {
    if (itemFilter === 'all') return assignments
    return assignments.filter(a => a.itemName === itemFilter)
  }, [assignments, itemFilter])

  // Group assignments by auction date
  const groupedAssignments = useMemo(() => {
    const groups: Record<string, AuctionAssignment[]> = {}
    
    filteredByItem.forEach(assignment => {
      const date = assignment.auctionDate || 'Unknown'
      if (!groups[date]) {
        groups[date] = []
      }
      groups[date].push(assignment)
    })
    
    // Sort dates in descending order (newest first)
    const sortedDates = Object.keys(groups).sort((a, b) => {
      if (a === 'Unknown') return 1
      if (b === 'Unknown') return -1
      return new Date(b).getTime() - new Date(a).getTime()
    })
    
    return sortedDates.map(date => ({
      date,
      assignments: groups[date]
    }))
  }, [filteredByItem])

  // Track expanded state for each date, latest (index 0) is expanded by default
  const [expandedDates, setExpandedDates] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {}
    groupedAssignments.forEach((group, index) => {
      initial[group.date] = index === 0 // Only the first (latest) date is expanded
    })
    return initial
  })

  const toggleDate = (date: string) => {
    setExpandedDates(prev => ({
      ...prev,
      [date]: !prev[date]
    }))
  }

  return (
    <Card className="ro-border bg-card/80 backdrop-blur">
      <CardHeader className="pb-3">
        <CardTitle className={`flex items-center gap-2 text-lg ${colorClass}`}>
          {icon}
          {title}
          <Badge variant="outline" className="ml-auto text-sm">
            {filteredByItem.length}
          </Badge>
        </CardTitle>
        {/* Item Filter Buttons - Always show all items */}
        {uniqueItems.length > 0 && (
          <div className="flex items-center gap-1.5 mt-2 flex-wrap">
            <Button
              size="sm"
              variant={itemFilter === 'all' ? 'default' : 'outline'}
              onClick={() => setItemFilter('all')}
              className="h-7 text-xs px-2.5"
            >
              All
            </Button>
            {uniqueItems.map(item => (
              <Button
                key={item}
                size="sm"
                variant={itemFilter === item ? 'default' : 'outline'}
                onClick={() => setItemFilter(item)}
                className="h-7 text-xs px-2.5"
              >
                {item}
              </Button>
            ))}
          </div>
        )}
      </CardHeader>
      <CardContent className="space-y-3">
        {filteredByItem.length === 0 ? (
          <p className="text-muted-foreground text-base text-center py-4">
            No items assigned yet.
          </p>
        ) : (
          groupedAssignments.map(({ date, assignments: dateAssignments }, index) => {
            const isExpanded = expandedDates[date] ?? index === 0
            
            return (
              <Collapsible 
                key={date} 
                open={isExpanded}
                onOpenChange={() => toggleDate(date)}
              >
                {/* Date Header - Clickable */}
                <CollapsibleTrigger className="w-full">
                  <div className="flex items-center gap-2 p-2 rounded-lg hover:bg-secondary/50 transition-colors cursor-pointer border border-border bg-secondary/20">
                    <Calendar className="h-4 w-4 text-primary" />
                    <h4 className="text-sm font-semibold text-primary">
                      {date !== 'Unknown' ? formatDate(date) : 'Unknown Date'}
                    </h4>
                    {index === 0 && (
                      <Badge className="bg-primary/20 text-primary border-primary/30 text-xs">
                        Latest
                      </Badge>
                    )}
                    <Badge variant="outline" className="text-xs ml-auto">
                      {dateAssignments.length}
                    </Badge>
                    <ChevronDown className={`h-4 w-4 text-muted-foreground transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                  </div>
                </CollapsibleTrigger>
                
                {/* Assignments for this date */}
                <CollapsibleContent>
                  <div className="space-y-2 pt-2">
                    {dateAssignments.map((assignment) => (
                      <AssignmentCard key={assignment.id} assignment={assignment} />
                    ))}
                  </div>
                </CollapsibleContent>
              </Collapsible>
            )
          })
        )}
      </CardContent>
    </Card>
  )
}

function AssignmentCard({ assignment }: { assignment: AuctionAssignment }) {
  const isPartyAssignment = !!assignment.partyName

  return (
    <div className="flex items-start gap-3 p-3 rounded-lg bg-secondary/30 border border-border">
      <div className="flex-shrink-0 w-12 h-12 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center overflow-hidden">
        {assignment.itemImageUrl ? (
          <Image
            src={assignment.itemImageUrl}
            alt={assignment.itemName}
            width={48}
            height={48}
            className="w-full h-full object-cover"
          />
        ) : (
          <Scroll className="h-5 w-5 text-primary" />
        )}
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-medium text-sm text-primary truncate">
          {assignment.itemName}
        </p>
        <div className="flex items-center gap-2 mt-1 flex-wrap">
          {isPartyAssignment ? (
            <>
              <div className="flex items-center gap-1">
                <Users className="h-3.5 w-3.5 text-muted-foreground" />
                <span className="text-sm font-medium">{assignment.partyName}</span>
              </div>
              {assignment.partyMembers && assignment.partyMembers.length > 0 && (
                <div className="flex gap-1 flex-wrap">
                  {assignment.partyMembers.map((ign: string, idx: number) => (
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
          <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
            <span className="text-xs text-muted-foreground">
              {assignment.itemName === 'Feathers' ? 'Page No.' : 'No.'}
            </span>
            {assignment.numbers.map((num) => (
              <Badge 
                key={num} 
                variant="outline" 
                className="text-xs bg-primary/10 text-primary border-primary/30 font-mono px-1.5"
              >
                {num}
              </Badge>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

function AuctionGuide({ onClose }: { onClose: () => void }) {
  return (
    <div className="p-4 rounded-lg bg-primary/10 border-2 border-primary/30">
      <div className="flex items-start justify-between gap-2 mb-3">
        <h4 className="text-base font-semibold text-primary flex items-center gap-2">
          <HelpCircle className="h-5 w-5" />
          How to Find Auction Assignments
        </h4>
        <Button
          variant="ghost"
          size="icon"
          onClick={onClose}
          className="h-6 w-6 text-muted-foreground hover:text-foreground"
        >
          <X className="h-4 w-4" />
        </Button>
      </div>
      <p className="text-base text-foreground mb-3">
        Please select <span className="font-bold text-primary">&quot;Guild Auction&quot;</span> and <span className="font-bold text-primary">&quot;ALL&quot;</span> Tab
      </p>
      <div className="relative w-full rounded-lg overflow-hidden border border-border">
        <Image
          src="/images/auction-guide.png"
          alt="Guild Auction Guide - Select Guild Auction from the menu"
          width={600}
          height={400}
          className="w-full h-auto"
        />
      </div>
    </div>
  )
}
