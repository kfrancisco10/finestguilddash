import type { GuildMember, ClassStats, RankDistribution, GuildOverview, Announcement, GuildEvent, AuctionItem, AuctionAssignment } from './types'

export const guildOverview: GuildOverview = {
  name: 'Finest Guild',
  server: 'Prontera 4',
  totalMembers: 69,
  onlineMembers: 23,
  classesActive: 18,
  newestMember: 'Layrif'
}

export const classStats: ClassStats[] = [
  {
    category: 'Swordsman',
    classes: [
      { name: 'Lord Knight', count: 1 },
      { name: 'Paladin', count: 10 }
    ],
    total: 11
  },
  {
    category: 'Mage',
    classes: [
      { name: 'High Wizard', count: 1 },
      { name: 'Professor', count: 6 }
    ],
    total: 7
  },
  {
    category: 'Archer',
    classes: [
      { name: 'Sniper', count: 2 },
      { name: 'Clown', count: 2 },
      { name: 'Gypsy', count: 5 }
    ],
    total: 9
  },
  {
    category: 'Thief',
    classes: [
      { name: 'Assassin Cross', count: 5 },
      { name: 'Stalker', count: 0 }
    ],
    total: 5
  },
  {
    category: 'Acolyte',
    classes: [
      { name: 'High Priest', count: 13 },
      { name: 'Champion', count: 2 }
    ],
    total: 15
  },
  {
    category: 'Merchant',
    classes: [
      { name: 'Mastersmith', count: 5 },
      { name: 'Biochemist', count: 3 }
    ],
    total: 8
  },
  {
    category: 'Doram',
    classes: [
      { name: 'Summoner', count: 4 }
    ],
    total: 4
  }
]

export const rankDistribution: RankDistribution[] = [
  { rank: 'Guild Master', count: 1, color: 'bg-ro-gold' },
  { rank: 'Officer', count: 2, color: 'bg-ro-orange' },
  { rank: 'Elite', count: 6, color: 'bg-ro-purple' },
  { rank: 'Core', count: 22, color: 'bg-ro-blue' },
  { rank: 'Member', count: 15, color: 'bg-ro-green' },
  { rank: 'Newbie', count: 23, color: 'bg-muted-foreground' }
]

export const recentMembers: GuildMember[] = [
  {
    id: '1',
    ign: 'Layrif',
    class: 'Assassin Cross',
    level: 99,
    rank: 'Newbie',
    position: 'Elite',
    guildPoints: 1,
    joinedAt: '2026-05-14 00:16:30',
    isOnline: true
  },
  {
    id: '2',
    ign: 'Mind',
    class: 'High Wizard',
    level: 99,
    rank: 'Newbie',
    position: 'Elite',
    guildPoints: 1,
    joinedAt: '2026-05-13 23:50:27',
    isOnline: false
  },
  {
    id: '3',
    ign: 'Eugenoz',
    class: 'Paladin',
    level: 99,
    rank: 'Newbie',
    position: 'Main',
    guildPoints: 1,
    joinedAt: '2026-05-13 23:22:48',
    isOnline: true
  },
  {
    id: '4',
    ign: 'MasumiXD',
    class: 'Professor',
    level: 99,
    rank: 'Newbie',
    position: 'Main',
    guildPoints: 1,
    joinedAt: '2026-05-13 23:22:06',
    isOnline: false
  },
  {
    id: '5',
    ign: 'CHOBsDO',
    class: 'Paladin',
    level: 99,
    rank: 'Newbie',
    position: 'Elite',
    guildPoints: 2,
    joinedAt: '2026-05-13 23:18:26',
    isOnline: true
  }
]

export const allMembers: GuildMember[] = [
  {
    id: 'm1',
    ign: 'Temphy',
    class: 'Lord Knight',
    level: 99,
    rank: 'Guild Master',
    position: 'Main',
    guildPoints: 194,
    joinedAt: '2024-01-15',
    isOnline: true
  },
  {
    id: 'm2',
    ign: 'NongNual',
    class: 'High Priest',
    level: 99,
    rank: 'Officer',
    position: 'Main',
    guildPoints: 187,
    joinedAt: '2024-01-20',
    isOnline: true
  },
  {
    id: 'm3',
    ign: 'Yuki秋',
    class: 'High Priest',
    level: 99,
    rank: 'Elite',
    position: 'Main',
    guildPoints: 178,
    joinedAt: '2024-02-20',
    isOnline: true
  },
  {
    id: 'm4',
    ign: 'ShadowBlade',
    class: 'Assassin Cross',
    level: 99,
    rank: 'Elite',
    position: 'Elite',
    guildPoints: 165,
    joinedAt: '2024-03-01',
    isOnline: false
  },
  {
    id: 'm5',
    ign: 'MagicStorm',
    class: 'High Wizard',
    level: 99,
    rank: 'Core',
    position: 'Elite',
    guildPoints: 142,
    joinedAt: '2024-03-15',
    isOnline: true
  },
  ...recentMembers
]

export const announcements: Announcement[] = [
  {
    id: 'a1',
    title: 'WoE Schedule Update',
    content: 'This week\'s War of Emperium will be held on Saturday at 20:00 server time. All members are required to participate. Check Discord for castle assignments.',
    author: 'Temphy',
    createdAt: '2026-05-14',
    isPinned: true,
    isAdminOnly: false
  },
  {
    id: 'a2',
    title: 'New Member Guidelines',
    content: 'Welcome to all new members! Please read the guild rules in Discord and introduce yourself. Minimum GP contribution is 5 points per week.',
    author: 'NongNual',
    createdAt: '2026-05-13',
    isPinned: true,
    isAdminOnly: false
  },
  {
    id: 'a3',
    title: 'Officer Meeting Notes',
    content: 'Discussion about upcoming guild expansion and new recruitment strategy. Budget approved for MVP hunting supplies.',
    author: 'Temphy',
    createdAt: '2026-05-12',
    isPinned: false,
    isAdminOnly: true
  }
]

export const guildEvents: GuildEvent[] = [
  {
    id: 'e1',
    title: 'War of Emperium',
    description: 'Weekly castle siege battle. Full attendance required.',
    date: '2026-05-18 20:00',
    type: 'WoE',
    isAdminOnly: false
  },
  {
    id: 'e2',
    title: 'MVP Hunt - Baphomet',
    description: 'Organized MVP hunt for cards and rare drops.',
    date: '2026-05-16 19:00',
    type: 'MVP Hunt',
    isAdminOnly: false
  },
  {
    id: 'e3',
    title: 'Officer Strategy Meeting',
    description: 'Planning for next month WoE strategy.',
    date: '2026-05-15 21:00',
    type: 'Guild Meeting',
    isAdminOnly: true
  }
]

export const auctionItems: AuctionItem[] = [
  { id: 'item1', name: 'Puppet Fragment Opt. Album III' }
]

export const auctionAssignments: AuctionAssignment[] = [
  {
    id: 'aa1',
    itemId: 'item1',
    itemName: 'Puppet Fragment Opt. Album III',
    memberId: 'm2',
    memberIgn: 'NongNual',
    memberClass: 'High Priest',
    assignedAt: '2026-05-14',
    assignedBy: 'Temphy',
    numbers: [1, 5, 12]
  },
  {
    id: 'aa2',
    itemId: 'item1',
    itemName: 'Puppet Fragment Opt. Album III',
    memberId: 'm4',
    memberIgn: 'ShadowBlade',
    memberClass: 'Assassin Cross',
    assignedAt: '2026-05-13',
    assignedBy: 'Temphy',
    numbers: [3, 8]
  }
]
