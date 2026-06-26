'use client'

import { useMemo } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import type { GuildMember, RoClass } from '@/lib/types'

interface ClassStatsProps {
  members: GuildMember[]
}

const categoryColors: Record<string, string> = {
  'Swordsman': 'bg-ro-red',
  'Mage': 'bg-ro-blue',
  'Archer': 'bg-ro-green',
  'Thief': 'bg-ro-purple',
  'Acolyte': 'bg-ro-gold',
  'Merchant': 'bg-ro-orange',
  'Doram': 'bg-chart-2'
}

// Map classes to their categories (trans classes only)
const classToCategory: Record<RoClass, string> = {
  // Swordsman tree
  'Swordsman': 'Swordsman',
  'Lord Knight': 'Swordsman',
  'Paladin': 'Swordsman',
  // Mage tree
  'Mage': 'Mage',
  'High Wizard': 'Mage',
  'Professor': 'Mage',
  // Archer tree
  'Archer': 'Archer',
  'Sniper': 'Archer',
  'Bard': 'Archer',
  'Clown': 'Archer',
  'Gypsy': 'Archer',
  // Thief tree
  'Thief': 'Thief',
  'Assassin Cross': 'Thief',
  'Stalker': 'Thief',
  // Acolyte tree
  'Acolyte': 'Acolyte',
  'High Priest': 'Acolyte',
  'Champion': 'Acolyte',
  // Merchant tree
  'Merchant': 'Merchant',
  'Mastersmith': 'Merchant',
  'Biochemist': 'Merchant',
  // Doram tree
  'Doram': 'Doram',
  'Summoner': 'Doram',
  // Unknown
  'Unknown': 'Unknown'
}

// Define the order and trans classes per category
const categoryOrder = ['Swordsman', 'Mage', 'Archer', 'Thief', 'Acolyte', 'Merchant', 'Doram']
const transClassesByCategory: Record<string, RoClass[]> = {
  'Swordsman': ['Lord Knight', 'Paladin'],
  'Mage': ['High Wizard', 'Professor'],
  'Archer': ['Sniper', 'Clown', 'Gypsy'],
  'Thief': ['Assassin Cross', 'Stalker'],
  'Acolyte': ['High Priest', 'Champion'],
  'Merchant': ['Mastersmith', 'Biochemist'],
  'Doram': ['Summoner']
}

export function ClassStats({ members }: ClassStatsProps) {
  const stats = useMemo(() => {
    // Count members by class
    const classCounts: Record<string, number> = {}
    
    members.forEach(member => {
      classCounts[member.class] = (classCounts[member.class] || 0) + 1
    })

    // Build category stats
    return categoryOrder.map(category => {
      const transClasses = transClassesByCategory[category] || []
      const classes = transClasses.map(cls => ({
        name: cls,
        count: classCounts[cls] || 0
      }))
      
      const total = classes.reduce((sum, cls) => sum + cls.count, 0)
      
      return {
        category,
        classes,
        total
      }
    }).filter(cat => cat.total > 0 || cat.classes.some(c => c.count > 0))
  }, [members])

  return (
    <Card className="ro-border bg-card/80 backdrop-blur">
      <CardHeader className="pb-3">
        <CardTitle className="text-ro-pink text-xl">Class Statistics</CardTitle>
      </CardHeader>
      <CardContent>
        {stats.length === 0 ? (
          <p className="text-base text-muted-foreground text-center py-4">No members yet</p>
        ) : (
          <div className="grid gap-4">
            {stats.map((category) => (
              <div key={category.category} className="space-y-1">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className={`w-3 h-3 rounded-full ${categoryColors[category.category] || 'bg-muted'}`} />
                    <span className="text-base font-medium">{category.category}</span>
                  </div>
                  <span className="text-base font-mono text-primary">{category.total}</span>
                </div>
                <div className="pl-5 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
                  {category.classes.map((cls) => (
                    <span key={cls.name}>
                      {cls.name}
                      <span className="ml-1 text-foreground">{cls.count}</span>
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
