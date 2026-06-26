'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import type { GuildMember } from '@/lib/types'

interface MemberCardsProps {
  members: GuildMember[]
  title?: string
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

export function MemberCards({ members, title = 'Recent Members' }: MemberCardsProps) {
  return (
    <Card className="ro-border bg-card/80 backdrop-blur">
      <CardHeader className="pb-3">
        <CardTitle className="text-ro-pink text-xl">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="max-h-[600px] overflow-y-auto grid gap-3">
          {members.map((member) => (
            <div 
              key={member.id}
              className="flex items-center justify-between p-4 rounded-lg bg-secondary/30 border border-border"
            >
              <div className="flex items-center gap-3">
                <div className="relative">
                  <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center text-xl font-bold text-primary">
                    {member.ign.charAt(0)}
                  </div>
                  <div className={`absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full border-2 border-card ${member.isOnline ? 'bg-ro-green status-online' : 'bg-muted'}`} />
                </div>
                <div className="font-medium text-base">{member.ign}</div>
              </div>
              <div className="text-right flex flex-col items-end gap-1.5">
                <Badge variant="outline" className={`text-sm ${classColors[member.class] || classColors['Unknown']}`}>
                  {member.class}
                </Badge>
                <Badge 
                  variant="outline" 
                  className={`text-sm ${member.position === 'Main' 
                    ? 'bg-ro-gold/20 text-ro-gold border-ro-gold/30' 
                    : 'bg-ro-purple/20 text-ro-purple border-ro-purple/30'
                  }`}
                >
                  {member.position}
                </Badge>
              </div>
            </div>
          ))}
        </div>
        <p className="text-xs text-muted-foreground mt-2 text-center">
          Showing {members.length} member{members.length !== 1 ? 's' : ''}
        </p>
      </CardContent>
    </Card>
  )
}
