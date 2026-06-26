'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import type { GuildMember } from '@/lib/types'

interface MemberTableProps {
  members: GuildMember[]
  title?: string
  showAll?: boolean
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

export function MemberTable({ members, title = 'Recent Members', showAll = false }: MemberTableProps) {
  const displayMembers = showAll ? members : members.slice(0, 5)

  return (
    <Card className="ro-border bg-card/80 backdrop-blur">
      <CardHeader className="pb-3">
        <CardTitle className="text-ro-pink text-xl">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="max-h-[480px] overflow-y-auto">
          <Table>
            <TableHeader className="sticky top-0 bg-card z-10">
              <TableRow className="border-border hover:bg-transparent">
                <TableHead className="text-muted-foreground text-sm">IGN</TableHead>
                <TableHead className="text-muted-foreground text-sm">Class</TableHead>
                <TableHead className="text-muted-foreground text-sm text-center">Position</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {members.map((member) => (
                <TableRow key={member.id} className="border-border">
                  <TableCell className="font-medium text-base">
                    <div className="flex items-center gap-2">
                      <div className={`w-3 h-3 rounded-full ${member.isOnline ? 'bg-ro-green status-online' : 'bg-muted'}`} />
                      {member.ign}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className={`text-sm ${classColors[member.class] || classColors['Unknown']}`}>
                      {member.class}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-center">
                    <Badge 
                      variant="outline" 
                      className={`text-sm ${member.position === 'Main' 
                        ? 'bg-ro-gold/20 text-ro-gold border-ro-gold/30' 
                        : 'bg-ro-purple/20 text-ro-purple border-ro-purple/30'
                      }`}
                    >
                      {member.position}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
        <p className="text-xs text-muted-foreground mt-2 text-center">
          Showing {members.length} member{members.length !== 1 ? 's' : ''}
        </p>
      </CardContent>
    </Card>
  )
}
