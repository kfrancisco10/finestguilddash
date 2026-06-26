'use client'

import { Lock, Calendar, Swords, Target, Users, MapPin } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { useAuth } from '@/lib/auth-context'
import { formatDateTime } from '@/lib/date-utils'
import type { GuildEvent } from '@/lib/types'

interface EventsProps {
  events: GuildEvent[]
}

const eventTypeIcons: Record<string, React.ReactNode> = {
  'WoE': <Swords className="h-5 w-5" />,
  'MVP Hunt': <Target className="h-5 w-5" />,
  'Guild Meeting': <Users className="h-5 w-5" />,
  'Dungeon Run': <MapPin className="h-5 w-5" />,
  'Other': <Calendar className="h-5 w-5" />
}

const eventTypeColors: Record<string, string> = {
  'WoE': 'bg-ro-red/20 text-ro-red border-ro-red/30',
  'MVP Hunt': 'bg-ro-orange/20 text-ro-orange border-ro-orange/30',
  'Guild Meeting': 'bg-ro-blue/20 text-ro-blue border-ro-blue/30',
  'Dungeon Run': 'bg-ro-green/20 text-ro-green border-ro-green/30',
  'Other': 'bg-muted text-muted-foreground border-border'
}

export function Events({ events }: EventsProps) {
  const { isAdmin } = useAuth()

  const visibleEvents = events.filter((e) => !e.isAdminOnly || isAdmin)

  return (
    <Card className="ro-border bg-card/80 backdrop-blur">
      <CardHeader className="pb-3">
        <CardTitle className="text-ro-pink text-xl flex items-center gap-2">
          Upcoming Events
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {visibleEvents.length === 0 ? (
          <p className="text-base text-muted-foreground text-center py-4">
            No upcoming events
          </p>
        ) : (
          visibleEvents.map((event) => (
            <div 
              key={event.id}
              className={`p-4 rounded-lg border ${
                event.isAdminOnly
                  ? 'bg-ro-purple/5 border-ro-purple/20'
                  : 'bg-secondary/30 border-border'
              }`}
            >
              <div className="flex items-start justify-between gap-2 mb-2">
                <div className="flex items-center gap-2">
                  {eventTypeIcons[event.type]}
                  <h4 className="font-medium text-base">{event.title}</h4>
                  {event.isAdminOnly && (
                    <Lock className="h-4 w-4 text-ro-purple" />
                  )}
                </div>
                <Badge variant="outline" className={`text-sm ${eventTypeColors[event.type]}`}>
                  {event.type}
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground mb-3">
                {event.description}
              </p>
              <div className="flex items-center gap-1 text-sm text-primary">
                <Calendar className="h-4 w-4" />
                {formatDateTime(event.date)}
              </div>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  )
}
