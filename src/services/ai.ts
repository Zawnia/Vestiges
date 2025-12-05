import type { Item, Location, NPC, Relationship } from '../types'

export type JournalAnalysisResult = {
  npcs: Array<Partial<NPC>>
  locations: Array<Partial<Location>>
  items: Array<Partial<Item> & { ownerName?: string }>
  relationships: Array<
    Omit<Relationship, 'sourceId' | 'targetId'> & { sourceName: string; targetName: string }
  >
}

type Provider = 'local'

const SYSTEM_PROMPT = `
Tu es un assistant de structuration de données pour une campagne de JDR. Tu reçois des notes libres décrivant des PNJ, des lieux, des objets et des relations. Tu dois retourner EXCLUSIVEMENT du JSON strict sans markdown ni prose, qui correspond exactement aux interfaces TypeScript suivantes :
{
  "npcs": Array<{ "name": string; "description"?: string; "tags"?: string[]; "imageUrl"?: string; "race"?: string; "class"?: string; "status"?: "friend" | "foe" | "neutral"; "locationId"?: string }>,
  "locations": Array<{ "name": string; "description"?: string; "tags"?: string[]; "imageUrl"?: string; "type"?: "city" | "dungeon" | "tavern" }>,
  "items": Array<{ "name": string; "description"?: string; "tags"?: string[]; "imageUrl"?: string; "quantity"?: number; "rarity"?: "common" | "uncommon" | "rare" | "epic" | "legendary"; "ownerName"?: string }>,
  "relationships": Array<{ "sourceName": string; "targetName": string; "type": "love" | "hate" | "family" | "trade"; "strength"?: number }>
}
- Utilise les noms d'entités (sourceName/targetName) pour les relations, jamais d'IDs.
- Si une information est absente, omets simplement le champ.
- Ne renvoie AUCUN texte hors du JSON.`

const SUMMARY_PROMPT = `
Tu es un narrateur de jeu de rôle. À partir de notes brutes, écris un résumé immersif avec des points clés. Réponds uniquement avec du JSON strict :
{
  "title": string, // titre court du chapitre
  "summary": string, // paragraphe narratif concis
  "keyPoints": string[] // 3 à 6 bullet points courts
}
Pas de markdown, pas de texte hors JSON. Ton RP doit rester concis et évocateur.`

export async function analyzeJournal(
  notes: string,
  provider: Provider = 'local',
): Promise<JournalAnalysisResult> {
  if (provider !== 'local') {
    throw new Error('Only local provider is implemented')
  }

  const body = {
    model: 'qwen2.5-coder:14b',
    stream: false,
    messages: [
      { role: 'system', content: SYSTEM_PROMPT.trim() },
      { role: 'user', content: notes },
    ],
  }

  const resp = await fetch('http://localhost:11434/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })

  if (!resp.ok) {
    const text = await resp.text()
    throw new Error(`Ollama error: ${resp.status} ${text}`)
  }

  const data = await resp.json()
  const content = data?.message?.content
  if (!content || typeof content !== 'string') {
    throw new Error('Réponse IA vide ou invalide')
  }

  const parsed = safeParseJSON(content)
  return parsed
}

function safeParseJSON(raw: string): JournalAnalysisResult {
  // Try direct parse
  try {
    return JSON.parse(raw)
  } catch {
    // Try to extract JSON object substring
    const start = raw.indexOf('{')
    const end = raw.lastIndexOf('}')
    if (start !== -1 && end !== -1 && end > start) {
      const slice = raw.slice(start, end + 1)
      return JSON.parse(slice)
    }
    throw new Error('Impossible de parser le JSON renvoyé par l’IA')
  }
}

export type SummaryResult = { title: string; summary: string; keyPoints: string[] }

export async function summarizeStory(
  notes: string,
  provider: Provider = 'local',
): Promise<SummaryResult> {
  if (provider !== 'local') throw new Error('Only local provider is implemented')

  const body = {
    model: 'qwen2.5-coder:14b',
    stream: false,
    messages: [
      { role: 'system', content: SUMMARY_PROMPT.trim() },
      { role: 'user', content: notes },
    ],
  }

  const resp = await fetch('http://localhost:11434/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  if (!resp.ok) {
    const text = await resp.text()
    throw new Error(`Ollama error: ${resp.status} ${text}`)
  }
  const data = await resp.json()
  const content = data?.message?.content
  if (!content || typeof content !== 'string') throw new Error('Réponse IA vide ou invalide')

  try {
    return JSON.parse(content)
  } catch {
    const start = content.indexOf('{')
    const end = content.lastIndexOf('}')
    if (start !== -1 && end !== -1 && end > start) {
      return JSON.parse(content.slice(start, end + 1))
    }
    throw new Error('Impossible de parser le résumé JSON')
  }
}
