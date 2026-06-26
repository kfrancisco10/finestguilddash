'use client'

import { Pin, Lock, Calendar } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { useAuth } from '@/lib/auth-context'
import { formatDateTime } from '@/lib/date-utils'
import type { Announcement } from '@/lib/types'

interface AnnouncementsProps {
  announcements: Announcement[]
}

export function Announcements({ announcements }: AnnouncementsProps) {
  const { isAdmin } = useAuth()

  const visibleAnnouncements = announcements.filter(
    (a) => !a.isAdminOnly || isAdmin
  )

  return (
    <Card className="ro-border bg-card/80 backdrop-blur">
      <CardHeader className="pb-3">
        <CardTitle className="text-ro-pink text-xl flex items-center gap-2">
          Announcements
          {isAdmin && (
            <Badge variant="outline" className="text-sm bg-ro-gold/20 text-ro-gold border-ro-gold/30">
              Admin View
            </Badge>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {visibleAnnouncements.length === 0 ? (
          <p className="text-base text-muted-foreground text-center py-4">
            No announcements
          </p>
        ) : (
          visibleAnnouncements.map((announcement) => (
            <div 
              key={announcement.id}
              className={`p-4 rounded-lg border ${
                announcement.isPinned 
                  ? 'bg-primary/5 border-primary/20' 
                  : announcement.isAdminOnly
                    ? 'bg-ro-purple/5 border-ro-purple/20'
                    : 'bg-secondary/30 border-border'
              }`}
            >
              <div className="flex items-start justify-between gap-2 mb-2">
                <div className="flex items-center gap-2">
                  {announcement.isPinned && (
                    <Pin className="h-4 w-4 text-primary" />
                  )}
                  {announcement.isAdminOnly && (
                    <Lock className="h-4 w-4 text-ro-purple" />
                  )}
                  <h4 className="font-medium text-base">{announcement.title}</h4>
                </div>
              </div>
              <p className="text-sm text-muted-foreground mb-3 line-clamp-3">
                {announcement.content}
              </p>
              <div className="flex items-center justify-between text-sm text-muted-foreground">
                <span>by {announcement.author}</span>
                <span className="flex items-center gap-1">
                  <Calendar className="h-4 w-4" />
                  {formatDateTime(announcement.createdAt)}
                </span>
              </div>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  )
}
