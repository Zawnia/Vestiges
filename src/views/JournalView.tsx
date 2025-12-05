import { useMemo, useState } from 'react'
import {
  analyzeJournal,
  summarizeStory,
  type JournalAnalysisResult,
  type SummaryResult,
} from '../services/ai'
import { useCampaignStore } from '../store/campaignStore'
import { cn } from '../lib/utils'
import {
  Sparkles,
  Loader2,
  CheckCircle2,
  AlertTriangle,
  BookOpen,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react'
import type { Chapter } from '../types'

type PreviewState = JournalAnalysisResult | null

export default function JournalView() {
  const [notes, setNotes] = useState('')
  const [preview, setPreview] = useState<PreviewState>(null)
  const [summary, setSummary] = useState<SummaryResult | null>(null)
  const [loading, setLoading] = useState(false)
  const [summaryLoading, setSummaryLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const ingest = useCampaignStore((s) => s.ingestJournalData)
  const addChapter = useCampaignStore((s) => s.addChapter)
  const chapters = useCampaignStore((s) => s.chapters)
  const [selectedChapterId, setSelectedChapterId] = useState<string | null>(null)

  const hasPreview = useMemo(
    () =>
      !!preview &&
      ((preview?.npcs?.length ?? 0) > 0 ||
        (preview?.locations?.length ?? 0) > 0 ||
        (preview?.items?.length ?? 0) > 0 ||
        (preview?.relationships?.length ?? 0) > 0),
    [preview],
  )

  const handleAnalyze = async () => {
    setError(null)
    setLoading(true)
    setSummaryLoading(true)
    try {
      const [entities, sum] = await Promise.all([analyzeJournal(notes), summarizeStory(notes)])
      setPreview(entities)
      setSummary(sum)
    } catch (err) {
      console.error(err)
      setError(err instanceof Error ? err.message : 'Analyse impossible.')
    } finally {
      setLoading(false)
      setSummaryLoading(false)
    }
  }

  const handleIngest = () => {
    if (!preview) return
    ingest(preview)
    if (summary) {
      const resolveNames = (names?: string[]) =>
        (names ?? [])
          .map((name) => name?.trim())
          .filter(Boolean)
          .map((name) => {
            const state = useCampaignStore.getState()
            const npc = state.npcs.find((n) => n.name.toLowerCase() === name.toLowerCase())
            if (npc) return npc.id
            const loc = state.locations.find((l) => l.name.toLowerCase() === name.toLowerCase())
            if (loc) return loc.id
            const item = state.items.find((i) => i.name.toLowerCase() === name.toLowerCase())
            if (item) return item.id
            return null
          })
          .filter(Boolean) as string[]

      addChapter({
        title: summary.title,
        summary: summary.summary,
        keyPoints: summary.keyPoints ?? [],
        npcIds: resolveNames(preview.npcs?.map((n) => n.name ?? '')),
        locationIds: resolveNames(preview.locations?.map((l) => l.name ?? '')),
        itemIds: resolveNames(preview.items?.map((i) => i.name ?? '')),
      })
      setSelectedChapterId(null)
    }
    setPreview(null)
    setSummary(null)
    setNotes('')
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <Sparkles className="h-5 w-5 text-primary" />
        <div>
          <p className="font-display text-xl text-foreground">Journal & Analyse IA</p>
          <p className="text-sm text-muted">Écrivez vos notes, laissez l’IA suggérer des entités et un chapitre RP.</p>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-sm text-rose-100">
          <AlertTriangle className="h-4 w-4" /> {error}
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="glass-panel relative h-full rounded-2xl border border-border p-4 shadow-glow">
          <p className="text-xs uppercase tracking-[0.35em] text-muted mb-2">Notes</p>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Décrivez vos scènes, rumeurs, PNJs rencontrés, objets trouvés..."
            style={{ backgroundColor: 'hsl(var(--card) / 0.7)' }}
            className="min-h-[420px] w-full resize-none rounded-xl border border-border p-4 text-foreground placeholder:text-muted focus:border-primary focus:outline-none"
          />
          <div className="mt-3 flex justify-end">
            <button
              onClick={handleAnalyze}
              disabled={loading || !notes.trim()}
              className={cn(
                'rounded-xl px-4 py-2 text-sm font-medium shadow-glow transition',
                loading || !notes.trim()
                  ? 'bg-muted/20 text-muted cursor-not-allowed'
                  : 'bg-gradient-to-r from-primary to-secondary text-foreground',
              )}
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" /> Analyse...
                </span>
              ) : (
                'Analyser avec l’IA'
              )}
            </button>
          </div>
        </div>

        <div className="glass-panel h-full rounded-2xl border border-border p-4 shadow-glow">
          <p className="text-xs uppercase tracking-[0.35em] text-muted mb-2">Proposition IA</p>
          {!hasPreview && (
            <div className="grid h-full place-items-center text-muted min-h-[420px]">
              En attente d’analyse...
            </div>
          )}

          {hasPreview && preview && (
            <div className="space-y-3">
              {summary && (
                <div className="rounded-xl border border-primary/30 bg-primary/10 p-3 text-foreground">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <BookOpen className="h-5 w-5 text-primary" />
                      <p className="font-display text-lg">{summary.title}</p>
                    </div>
                    {summaryLoading && <Loader2 className="h-4 w-4 animate-spin text-muted" />}
                  </div>
                  <p className="mt-2 text-sm leading-relaxed">{summary.summary}</p>
                  {summary.keyPoints?.length ? (
                    <ul className="mt-2 space-y-1 text-sm text-muted">
                      {summary.keyPoints.map((p, idx) => (
                        <li key={idx}>• {p}</li>
                      ))}
                    </ul>
                  ) : null}
                </div>
              )}

              <PreviewSection title="PNJs" colorClass="border-primary/40">
                {preview.npcs?.map((npc) => (
                  <TempCard
                    key={npc.name}
                    title={npc.name ?? 'Sans nom'}
                    subtitle={`${npc.race ?? 'Race inconnue'} • ${npc.class ?? 'Classe inconnue'}`}
                    desc={npc.description}
                    tags={npc.tags}
                  />
                ))}
              </PreviewSection>

              <PreviewSection title="Lieux" colorClass="border-secondary/40">
                {preview.locations?.map((loc) => (
                  <TempCard
                    key={loc.name}
                    title={loc.name ?? 'Lieu sans nom'}
                    subtitle={loc.type ?? 'Type inconnu'}
                    desc={loc.description}
                    tags={loc.tags}
                  />
                ))}
              </PreviewSection>

              <PreviewSection title="Objets" colorClass="border-foreground/20">
                {preview.items?.map((item) => (
                  <TempCard
                    key={item.name}
                    title={item.name ?? 'Objet'}
                    subtitle={`${item.rarity ?? 'Commun'} • ${item.ownerName ?? 'Sans porteur'}`}
                    desc={item.description}
                    tags={item.tags}
                  />
                ))}
              </PreviewSection>

              <PreviewSection title="Relations" colorClass="border-border">
                {preview.relationships?.map((rel, idx) => (
                  <div
                    key={`${rel.sourceName}-${rel.targetName}-${idx}`}
                    className="rounded-xl border border-border px-3 py-2 text-sm text-foreground/90"
                  >
                    <p>
                      <span className="text-primary">{rel.sourceName}</span> →{' '}
                      <span className="text-secondary">{rel.targetName}</span>{' '}
                      <span className="text-muted">({rel.type})</span>
                    </p>
                    {rel.strength && (
                      <p className="text-xs text-muted">Intensité : {rel.strength}/10</p>
                    )}
                  </div>
                ))}
              </PreviewSection>

              <div className="flex justify-end">
                <button
                  onClick={handleIngest}
                  className="rounded-xl bg-gradient-to-r from-primary to-secondary px-4 py-2 text-sm font-medium text-foreground shadow-glow flex items-center gap-2"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  Valider & Intégrer
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {chapters.length > 0 && (
        <div className="glass-panel rounded-2xl border border-border p-4 shadow-glow">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-primary" />
              <p className="font-display text-lg text-foreground">Chapitres</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  if (!chapters.length) return
                  const idx = selectedChapterId
                    ? chapters.findIndex((c) => c.id === selectedChapterId)
                    : 0
                  const nextIdx = (idx - 1 + chapters.length) % chapters.length
                  setSelectedChapterId(chapters[nextIdx].id)
                }}
                className="rounded-full border border-border px-2 py-1 text-muted hover:text-foreground"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                onClick={() => {
                  if (!chapters.length) return
                  const idx = selectedChapterId
                    ? chapters.findIndex((c) => c.id === selectedChapterId)
                    : 0
                  const nextIdx = (idx + 1) % chapters.length
                  setSelectedChapterId(chapters[nextIdx].id)
                }}
                className="rounded-full border border-border px-2 py-1 text-muted hover:text-foreground"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="mt-3 grid gap-3 lg:grid-cols-3">
            <div className="lg:col-span-1 space-y-2">
              {chapters.map((ch) => (
                <button
                  key={ch.id}
                  onClick={() => setSelectedChapterId(ch.id)}
                  className={cn(
                    'w-full rounded-xl border px-3 py-2 text-left transition',
                    ch.id === selectedChapterId
                      ? 'border-primary/50 bg-primary/10 text-foreground'
                      : 'border-border bg-card text-muted hover:text-foreground',
                  )}
                >
                  <p className="font-display text-sm text-foreground">{ch.title}</p>
                  <p className="text-xs text-muted line-clamp-2">{ch.summary}</p>
                </button>
              ))}
            </div>

            <div className="lg:col-span-2 rounded-xl border border-border bg-card/60 p-4">
              {selectedChapterId ? (
                <ChapterDetail chapterId={selectedChapterId} />
              ) : (
                <p className="text-muted">Sélectionnez un chapitre pour afficher ses détails.</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function PreviewSection({
  title,
  children,
  colorClass,
}: {
  title: string
  children: React.ReactNode
  colorClass?: string
}) {
  if (!children) return null
  return (
    <div className="space-y-2">
      <p className="text-xs uppercase tracking-[0.3em] text-muted">{title}</p>
      <div className={cn('grid gap-2', colorClass)}>{children}</div>
    </div>
  )
}

function TempCard({
  title,
  subtitle,
  desc,
  tags,
}: {
  title?: string
  subtitle?: string
  desc?: string
  tags?: string[]
}) {
  return (
    <div
      className="rounded-xl border border-border p-3 shadow-inner"
      style={{ backgroundColor: 'hsl(var(--card) / 0.8)' }}
    >
      <p className="font-display text-lg text-foreground">{title}</p>
      {subtitle && <p className="text-xs uppercase tracking-[0.2em] text-muted">{subtitle}</p>}
      {desc && <p className="mt-2 text-sm text-foreground/90">{desc}</p>}
      {tags && tags.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-2">
          {tags.map((tag) => (
            <span
              key={tag}
              className="rounded-full border border-primary/30 bg-primary/10 px-2 py-1 text-xs text-primary"
            >
              {tag}
            </span>
          ))}
        </div>
      )}
    </div>
  )
}

function ChapterDetail({ chapterId }: { chapterId: string }) {
  const { chapters, npcs, locations, items } = useCampaignStore()
  const chapter = chapters.find((c) => c.id === chapterId)
  if (!chapter) return <p className="text-muted">Chapitre introuvable.</p>

  const renderList = (title: string, entries: { id: string; name: string }[]) => (
    <div>
      <p className="text-xs uppercase tracking-[0.3em] text-muted mb-1">{title}</p>
      {entries.length === 0 && <p className="text-muted text-sm">Aucune entrée</p>}
      <div className="flex flex-wrap gap-2">
        {entries.map((e) => (
          <span
            key={e.id}
            className="rounded-full border border-border bg-card px-3 py-1 text-xs text-foreground"
          >
            {e.name}
          </span>
        ))}
      </div>
    </div>
  )

  return (
    <div className="space-y-3">
      <p className="font-display text-lg text-foreground">{chapter.title}</p>
      <p className="text-sm text-foreground/90 leading-relaxed">{chapter.summary}</p>
      {chapter.keyPoints?.length ? (
        <ul className="text-sm text-muted space-y-1">
          {chapter.keyPoints.map((kp, idx) => (
            <li key={idx}>• {kp}</li>
          ))}
        </ul>
      ) : null}

      <div className="grid gap-3 md:grid-cols-2">
        {renderList(
          'PNJs',
          chapter.npcIds
            .map((id) => npcs.find((n) => n.id === id))
            .filter(Boolean)
            .map((n) => ({ id: n!.id, name: n!.name })),
        )}
        {renderList(
          'Lieux',
          chapter.locationIds
            .map((id) => locations.find((l) => l.id === id))
            .filter(Boolean)
            .map((l) => ({ id: l!.id, name: l!.name })),
        )}
        {renderList(
          'Objets',
          chapter.itemIds
            .map((id) => items.find((i) => i.id === id))
            .filter(Boolean)
            .map((i) => ({ id: i!.id, name: i!.name })),
        )}
      </div>
    </div>
  )
}
