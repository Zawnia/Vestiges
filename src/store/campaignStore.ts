import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import type { Item, Location, NPC, PlayerCharacter, Relationship, Chapter } from '../types'
import type { JournalAnalysisResult } from '../services/ai'

interface CampaignState {
  theme: 'barovia' | 'avernus'
  npcs: NPC[]
  pcs: PlayerCharacter[]
  locations: Location[]
  items: Item[]
  relationships: Relationship[]
  chapters: Chapter[]
  addNPC: (npc: NPC) => void
  updateNPC: (npc: NPC) => void
  deleteNPC: (id: string) => void
  addPC: (pc: PlayerCharacter) => void
  updatePC: (pc: PlayerCharacter) => void
  deletePC: (id: string) => void
  addLocation: (location: Location) => void
  updateLocation: (location: Location) => void
  deleteLocation: (id: string) => void
  addItem: (item: Item) => void
  updateItem: (item: Item) => void
  deleteItem: (id: string) => void
  setTheme: (theme: 'barovia' | 'avernus') => void
  ingestJournalData: (data: JournalAnalysisResult) => void
  addChapter: (chapter: Omit<Chapter, 'id'>) => void
}

const initialLocations: Location[] = [
  {
    id: 'loc-aurum-spire',
    name: 'Aurum Spire',
    description: 'Citadelle suspendue au-dessus d’un océan de nuages, gouvernée par un conseil d’archimages.',
    tags: ['capitale', 'arcanes', 'politique'],
    imageUrl: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=1200&q=80',
    type: 'city',
  },
  {
    id: 'loc-gloom-hollow',
    name: 'Gloom Hollow',
    description: 'Un dédale de cavernes luminescentes abritant des cultes oubliés et des reliques interdites.',
    tags: ['souterrain', 'mystère', 'relique'],
    imageUrl: 'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1200&q=80',
    type: 'dungeon',
  },
  {
    id: 'loc-ember-haven',
    name: "Taverne de l'Aube Scarlate",
    description: 'Refuge animé pour mercenaires, bardes et espions, au cœur d’une forêt embrumée.',
    tags: ['taverne', 'rumeurs', 'rencontres'],
    imageUrl: 'https://images.unsplash.com/photo-1523419400524-fc1e0c1a17e5?auto=format&fit=crop&w=1200&q=80',
    type: 'tavern',
  },
]

const initialPCs: PlayerCharacter[] = [
  {
    id: 'pc-aela',
    name: 'Aela Stormwatch',
    description: 'Guerrière céleste marquée par la foudre, protectrice des voies aériennes d’Aurum.',
    tags: ['tank', 'honorable', 'céleste'],
    imageUrl: 'https://images.unsplash.com/photo-1478720568477-152d9b164e26?auto=format&fit=crop&w=1200&q=80',
    race: 'Aasimar',
    class: 'Paladin',
    level: 7,
    locationId: 'loc-aurum-spire',
  },
  {
    id: 'pc-thorn',
    name: 'Thorn Ashvale',
    description: 'Vagabond sylvestre, arc d’if chantant et pacte secret avec les esprits du brouillard.',
    tags: ['furtif', 'pacte', 'archer'],
    imageUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=1200&q=80',
    race: 'Elfe des bois',
    class: 'Rôdeur',
    level: 6,
    locationId: 'loc-ember-haven',
  },
]

const initialNPCs: NPC[] = [
  {
    id: 'npc-lyria',
    name: 'Lyria Voss',
    description: 'Archiviste de la Tour d’Aurum, détentrice de cartes stellaires interdites.',
    tags: ['sage', 'enigmes', 'alliée potentielle'],
    imageUrl: 'https://images.unsplash.com/photo-1528892952291-009c663ce843?auto=format&fit=crop&w=1200&q=80',
    race: 'Elfe lunaire',
    class: 'Magicienne',
    status: 'friend',
    locationId: 'loc-aurum-spire',
  },
  {
    id: 'npc-dorian',
    name: 'Dorian Blackbriar',
    description: 'Espion masqué, collectionneur d’artefacts drow et d’alliances douteuses.',
    tags: ['voleur', 'renseignements', 'ambigu'],
    imageUrl: 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=1200&q=80',
    race: 'Humain',
    class: 'Rodeur',
    status: 'neutral',
    locationId: 'loc-ember-haven',
  },
  {
    id: 'npc-syra',
    name: 'Syra Noctblade',
    description: 'Chevalière bannie, armure runique chargée d’énergie sombre.',
    tags: ['guerrière', 'contrat', 'dangereuse'],
    imageUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=1200&q=80',
    race: 'Tieffeline',
    class: 'Chevalier noir',
    status: 'foe',
    locationId: 'loc-gloom-hollow',
  },
  {
    id: 'npc-merrin',
    name: 'Merrin Wakesong',
    description: 'Barde itinérant, porteur de chants anciens qui apaisent les tempêtes.',
    tags: ['barde', 'soins', 'rumeur'],
    imageUrl: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=1200&q=80',
    race: 'Halfelin',
    class: 'Barde',
    status: 'friend',
    locationId: 'loc-ember-haven',
  },
]

const initialItems: Item[] = [
  {
    id: 'item-astral-compass',
    name: 'Boussole Astrale',
    description: 'Pointe toujours vers la source de magie la plus proche.',
    tags: ['navigation', 'artéfact'],
    imageUrl: 'https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=1200&q=80',
    quantity: 1,
    rarity: 'rare',
    ownerId: 'npc-lyria',
  },
  {
    id: 'item-shadow-veil',
    name: 'Voile d’Ombre',
    description: 'Cape d’étoffe noire qui absorbe la lumière et étouffe les sons.',
    tags: ['discrétion', 'ombre'],
    imageUrl: 'https://images.unsplash.com/photo-1504198453319-5ce911bafcde?auto=format&fit=crop&w=1200&q=80',
    quantity: 1,
    rarity: 'epic',
    ownerId: 'npc-dorian',
  },
  {
    id: 'item-runic-gauntlet',
    name: 'Gantelet Runique',
    description: 'Inscrit de glyphes changeants, amplifie la force brute au prix d’un murmure constant.',
    tags: ['runique', 'force'],
    imageUrl: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=1200&q=80',
    quantity: 2,
    rarity: 'uncommon',
    ownerId: 'npc-syra',
  },
]

const initialRelationships: Relationship[] = [
  { sourceId: 'npc-lyria', targetId: 'npc-dorian', type: 'trade', strength: 5 },
  { sourceId: 'npc-dorian', targetId: 'npc-syra', type: 'hate', strength: 7 },
  { sourceId: 'npc-merrin', targetId: 'npc-lyria', type: 'love', strength: 6 },
]

const createId = () =>
  (typeof crypto !== 'undefined' && 'randomUUID' in crypto && crypto.randomUUID()) ||
  Math.random().toString(36).slice(2)

const normalizeName = (name: string) => name.trim().toLowerCase()

export const useCampaignStore = create<CampaignState>()(
  persist(
    (set, get) => ({
      theme: 'barovia',
      npcs: initialNPCs,
      pcs: initialPCs,
      locations: initialLocations,
      items: initialItems,
      relationships: initialRelationships,
      chapters: [],
      addNPC: (npc) => set({ npcs: [...get().npcs, npc] }),
      updateNPC: (npc) =>
        set({ npcs: get().npcs.map((n) => (n.id === npc.id ? npc : n)) }),
      deleteNPC: (id) => set({ npcs: get().npcs.filter((n) => n.id !== id) }),
      addPC: (pc) => set({ pcs: [...get().pcs, pc] }),
      updatePC: (pc) =>
        set({ pcs: get().pcs.map((p) => (p.id === pc.id ? pc : p)) }),
      deletePC: (id) => set({ pcs: get().pcs.filter((p) => p.id !== id) }),
      addLocation: (location) =>
        set({ locations: [...get().locations, location] }),
      updateLocation: (location) =>
        set({
          locations: get().locations.map((loc) =>
            loc.id === location.id ? location : loc,
          ),
        }),
      deleteLocation: (id) =>
        set({ locations: get().locations.filter((loc) => loc.id !== id) }),
      addItem: (item) => set({ items: [...get().items, item] }),
      updateItem: (item) =>
        set({ items: get().items.map((it) => (it.id === item.id ? item : it)) }),
      deleteItem: (id) => set({ items: get().items.filter((it) => it.id !== id) }),
      setTheme: (theme) => set({ theme }),
      addChapter: (chapter) =>
        set({ chapters: [...get().chapters, { ...chapter, id: createId() }] }),
      ingestJournalData: (data) => {
        const state = get()

        const mergeNpc = (incoming: Partial<NPC>) => {
          if (!incoming.name) return
          const index = state.npcs.findIndex((npc) => normalizeName(npc.name) === normalizeName(incoming.name!))
          const base: NPC = index >= 0 ? state.npcs[index] : {
            id: createId(),
            name: incoming.name,
            description: incoming.description ?? '',
            tags: incoming.tags ?? [],
            imageUrl: incoming.imageUrl ?? '',
            race: incoming.race ?? 'Humain',
            class: incoming.class ?? 'Aventurier',
            status: incoming.status ?? 'neutral',
            locationId: incoming.locationId ?? state.locations[0]?.id ?? '',
          }
          const merged: NPC = {
            ...base,
            description: mergeDescription(base.description, incoming.description),
            tags: mergeTags(base.tags, incoming.tags),
            imageUrl: base.imageUrl || incoming.imageUrl || '',
            race: base.race || incoming.race || 'Humain',
            class: base.class || incoming.class || 'Aventurier',
            status: incoming.status ?? base.status,
            locationId: incoming.locationId ?? base.locationId,
          }
          if (index >= 0) {
            state.npcs[index] = merged
          } else {
            state.npcs.push(merged)
          }
          return merged.id
        }

        const mergeLocation = (incoming: Partial<Location>) => {
          if (!incoming.name) return
          const index = state.locations.findIndex(
            (loc) => normalizeName(loc.name) === normalizeName(incoming.name!),
          )
          const base: Location = index >= 0 ? state.locations[index] : {
            id: createId(),
            name: incoming.name,
            description: incoming.description ?? '',
            tags: incoming.tags ?? [],
            imageUrl: incoming.imageUrl ?? '',
            type: incoming.type ?? 'city',
          }
          const merged: Location = {
            ...base,
            description: mergeDescription(base.description, incoming.description),
            tags: mergeTags(base.tags, incoming.tags),
            imageUrl: base.imageUrl || incoming.imageUrl || '',
            type: incoming.type ?? base.type,
          }
          if (index >= 0) {
            state.locations[index] = merged
          } else {
            state.locations.push(merged)
          }
          return merged.id
        }

        const mergeItem = (incoming: Partial<Item> & { ownerName?: string }) => {
          if (!incoming.name) return
          const index = state.items.findIndex(
            (it) => normalizeName(it.name) === normalizeName(incoming.name!),
          )
          let ownerId = ''
          if (incoming.ownerName) {
            const foundOwner = state.npcs.find(
              (npc) => normalizeName(npc.name) === normalizeName(incoming.ownerName!),
            )
            ownerId = foundOwner?.id ?? ''
          }

          const base: Item = index >= 0 ? state.items[index] : {
            id: createId(),
            name: incoming.name,
            description: incoming.description ?? '',
            tags: incoming.tags ?? [],
            imageUrl: incoming.imageUrl ?? '',
            quantity: incoming.quantity ?? 1,
            rarity: incoming.rarity ?? 'common',
            ownerId,
          }
          const merged: Item = {
            ...base,
            description: mergeDescription(base.description, incoming.description),
            tags: mergeTags(base.tags, incoming.tags),
            imageUrl: base.imageUrl || incoming.imageUrl || '',
            quantity: incoming.quantity ?? base.quantity,
            rarity: incoming.rarity ?? base.rarity,
            ownerId: ownerId || base.ownerId,
          }
          if (index >= 0) {
            state.items[index] = merged
          } else {
            state.items.push(merged)
          }
        }

        data.locations?.forEach(mergeLocation)
        data.npcs?.forEach(mergeNpc)
        data.items?.forEach(mergeItem)

        const getEntityIdByName = (name: string) => {
          const npc = state.npcs.find((e) => normalizeName(e.name) === normalizeName(name))
          if (npc) return npc.id
          const loc = state.locations.find((e) => normalizeName(e.name) === normalizeName(name))
          if (loc) return loc.id
          // Create placeholder NPC if nothing found
          const placeholder: NPC = {
            id: createId(),
            name,
            description: 'Entrée créée depuis le journal.',
            tags: ['journal'],
            imageUrl: '',
            race: 'Humain',
            class: 'Inconnu',
            status: 'neutral',
            locationId: state.locations[0]?.id ?? '',
          }
          state.npcs.push(placeholder)
          return placeholder.id
        }

        const mergedRelations = [...state.relationships]
        data.relationships?.forEach((rel) => {
          const sourceId = getEntityIdByName(rel.sourceName)
          const targetId = getEntityIdByName(rel.targetName)
          const existingIndex = mergedRelations.findIndex(
            (r) => r.sourceId === sourceId && r.targetId === targetId,
          )
          const strength = rel.strength ?? 5
          if (existingIndex >= 0) {
            mergedRelations[existingIndex] = {
              ...mergedRelations[existingIndex],
              type: rel.type,
              strength,
            }
          } else {
            mergedRelations.push({ sourceId, targetId, type: rel.type, strength })
          }
        })

        set({
          npcs: [...state.npcs],
          locations: [...state.locations],
          items: [...state.items],
          relationships: mergedRelations,
          chapters: [...state.chapters],
        })
      },
    }),
    {
      name: 'vestiges-campaign',
      storage: createJSONStorage(() => localStorage),
    },
  ),
)

function mergeDescription(existing: string, incoming?: string) {
  if (!incoming || normalizeName(incoming) === normalizeName(existing)) return existing
  if (!existing) return incoming
  return `${existing}\n${incoming}`
}

function mergeTags(existing: string[], incoming?: string[]) {
  if (!incoming || incoming.length === 0) return existing
  const set = new Set([...existing, ...incoming])
  return Array.from(set)
}
