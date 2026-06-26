'use client'

import { useMemo } from 'react'
import { Shield, Users, Swords, Clock } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import type { GuildMember } from '@/lib/types'

interface GuildOverviewProps {
  guildName: string
  server: string
  members: GuildMember[]
}

export function GuildOverview({ guildName, server, members }: GuildOverviewProps) {
  // Calculate unique classes from members
  const uniqueClasses = useMemo(() => {
    const classes = new Set(members.map(m => m.class))
    return classes.size
  }, [members])

  // Get newest member (last joined)
  const newestMember = useMemo(() => {
    if (members.length === 0) return 'None'
    const sorted = [...members].sort((a, b) => 
      new Date(b.joinedAt).getTime() - new Date(a.joinedAt).getTime()
    )
    return sorted[0]?.ign || 'None'
  }, [members])

  return (
    <Card className="ro-border bg-card/80 backdrop-blur">
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-ro-pink text-xl">
          <Shield className="h-6 w-6" />
          <span>Guild Overview</span>
        </CardTitle>
        <p className="text-base text-muted-foreground">
          {guildName} — {server}
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <p className="text-sm text-muted-foreground flex items-center gap-1">
              <Swords className="h-4 w-4" />
              Classes Active
            </p>
            <p className="text-3xl font-bold text-primary">{uniqueClasses}</p>
          </div>
          <div className="space-y-1">
            <p className="text-sm text-muted-foreground flex items-center gap-1">
              <Users className="h-4 w-4" />
              Members
            </p>
            <p className="text-3xl font-bold text-primary">{members.length}</p>
          </div>
        </div>

        <div className="space-y-2 pt-2 border-t border-border">
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground flex items-center gap-1">
              <Clock className="h-4 w-4" />
              Newest Member
            </span>
            <span className="text-base font-medium text-ro-green">{newestMember}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
