// Guild member types
export type GuildRank = 'Guild Master' | 'Officer' | 'Elite' | 'Core' | 'Member' | 'Newbie'

export type GuildPosition = 'Main' | 'Elite'

export type RoClass = 
  | 'Swordsman' | 'Lord Knight' | 'Paladin'
  | 'Mage' | 'High Wizard' | 'Professor'
  | 'Archer' | 'Sniper' | 'Bard' | 'Clown' | 'Gypsy'
  | 'Thief' | 'Assassin Cross' | 'Stalker'
  | 'Acolyte' | 'High Priest' | 'Champion'
  | 'Merchant' | 'Mastersmith' | 'Biochemist'
  | 'Doram' | 'Summoner'
  | 'Unknown'

export interface GuildMember {
  id: string
  ign: string
  class: RoClass
  level: number
  rank: GuildRank
  position: GuildPosition
  guildPoints: number
  joinedAt: string
  isOnline: boolean
  avatarUrl?: string
}

export interface User {
  id: string
  email: string
  displayName: string
  role: 'admin' | 'member' | 'guest'
  linkedMember?: GuildMember
}

export interface ClassStats {
  category: string
  classes: {
    name: string
    count: number
  }[]
  total: number
}

export interface RankDistribution {
  rank: GuildRank
  count: number
  color: string
}

export interface GuildOverview {
  name: string
  server: string
  totalMembers: number
  onlineMembers: number
  classesActive: number
  newestMember: string
}

export interface Announcement {
  id: string
  title: string
  content: string
  author: string
  createdAt: string
  isPinned: boolean
  isAdminOnly: boolean
}

export interface GuildEvent {
  id: string
  title: string
  description: string
  date: string
  type: 'WoE' | 'MVP Hunt' | 'Guild Meeting' | 'Dungeon Run' | 'Other'
  isAdminOnly: boolean
}

export interface AuctionItem {
  id: string
  name: string
  imageUrl?: string
}

export type AuctionType = 'Guild League' | 'League Prizes' | 'Emperium Overrun'

export interface Party {
  id: string
  name: string
  partyNumber: number
  auctionDate?: string
  members: PartyMember[]
  createdAt: string
}

export interface PartyMember {
  id: string
  partyId: string
  memberId: string
  memberIgn: string
  createdAt: string
}

export interface AuctionAssignment {
  id: string
  itemId: string
  itemName: string
  itemImageUrl?: string
  memberId?: string
  memberIgn?: string
  memberClass?: RoClass
  partyId?: string
  partyName?: string
  partyMembers?: string[]
  assignedAt: string
  assignedBy: string
  numbers: number[]
  auctionDate: string
  auctionType: AuctionType
}
