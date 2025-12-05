export interface Entity {
  id: string
  name: string
  description: string
  tags: string[]
  imageUrl: string
}

export interface NPC extends Entity {
  race: string
  class: string
  status: 'friend' | 'foe' | 'neutral'
  locationId: string
}

export interface PlayerCharacter extends Entity {
  race: string
  class: string
  level: number
  locationId: string
}

export interface Location extends Entity {
  type: 'city' | 'dungeon' | 'tavern'
}

export interface Item extends Entity {
  quantity: number
  rarity: 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary'
  ownerId: string
}

export interface Relationship {
  sourceId: string
  targetId: string
  type: 'love' | 'hate' | 'family' | 'trade'
  strength: number // 1-10
}

export interface Chapter {
  id: string
  title: string
  summary: string
  keyPoints: string[]
  npcIds: string[]
  locationIds: string[]
  itemIds: string[]
}
