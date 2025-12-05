import React, { useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import {
  LayoutDashboard,
  Map,
  MapPin,
  Package,
  PanelLeftClose,
  PanelLeftOpen,
  ScrollText,
  GitBranch,
  Sparkles,
  Swords,
  Users2,
  Wand2,
} from 'lucide-react'
import { NavLink, Route, Routes, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useCampaignStore } from './store/campaignStore'
import { cn } from './lib/utils'
import type { Item, Location, NPC, PlayerCharacter } from './types'
import RelationshipGraph from './views/RelationshipGraph'
import JournalView from './views/JournalView'

const navItems = [
  { label: 'Dashboard', href: '/', icon: LayoutDashboard },
  { label: 'Personnages', href: '/npcs', icon: Users2 },
  { label: 'Carte', href: '/map', icon: Map },
  { label: 'Inventaire', href: '/inventory', icon: Package },
  { label: 'Journal', href: '/journal', icon: ScrollText },
  { label: 'Relations', href: '/relations', icon: GitBranch },
]

const statusColors: Record<NPC['status'], string> = {
  friend: 'text-emerald-300 bg-emerald-500/15 border-emerald-500/30',
  foe: 'text-rose-300 bg-rose-500/15 border-rose-500/30',
  neutral: 'text-amber-200 bg-amber-500/15 border-amber-500/30',
}

type CharacterKind = 'npc' | 'pc'

const createId = () =>
  (typeof crypto !== 'undefined' && 'randomUUID' in crypto && crypto.randomUUID()) ||
  Math.random().toString(36).slice(2)

function ThemeToggle() {
  const { theme, setTheme } = useCampaignStore()
  return (
    <div className="flex items-center gap-2">
      <button
        onClick={() => setTheme('barovia')}
        className={cn(
          'h-8 w-8 rounded-full border transition',
          theme === 'barovia'
            ? 'border-primary shadow-glow'
            : 'border-border bg-card',
        )}
        style={{ background: 'linear-gradient(135deg, hsl(264 72% 60%), hsl(215 20% 65%))' }}
        aria-label="Barovia"
      />
      <button
        onClick={() => setTheme('avernus')}
        className={cn(
          'h-8 w-8 rounded-full border transition',
          theme === 'avernus'
            ? 'border-primary shadow-glow'
            : 'border-border bg-card',
        )}
        style={{ background: 'linear-gradient(135deg, #be123c, #b45309)' }}
        aria-label="Avernus"
      />
    </div>
  )
}

function Sidebar({
  collapsed,
  onToggle,
}: {
  collapsed: boolean
  onToggle: () => void
}) {
  const { pathname } = useLocation()

  return (
    <aside
      className={cn(
        'glass-panel border-l-0 border-t-0 hidden sm:flex h-screen flex-col justify-between transition-[width] duration-300',
        collapsed ? 'w-20' : 'w-64',
      )}
    >
      <div className="flex flex-col gap-6 p-4">
        <div className="flex items-center gap-3 px-2">
          <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-violet-600/80 to-amber-500/80 shadow-glow grid place-items-center">
            <Sparkles className="h-5 w-5 text-slate-50" />
          </div>
          {!collapsed && (
            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-slate-400">Vestiges</p>
              <p className="font-display text-lg text-slate-50">Campaign</p>
            </div>
          )}
        </div>

        {!collapsed && (
      <div className="flex items-center justify-between rounded-xl border border-border bg-card px-3 py-2">
        <p className="text-xs uppercase tracking-[0.2em] text-muted">Thème</p>
        <ThemeToggle />
      </div>
        )}

        <nav className="flex flex-col gap-2">
          {navItems.map(({ href, label, icon: Icon }) => {
            const active = pathname === href
            return (
              <NavLink
                key={href}
                to={href}
                className={cn(
                  'group flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition-colors',
                  'hover:bg-white/5 hover:text-slate-50',
                  active
                    ? 'bg-white/10 text-white shadow-inner shadow-violet-500/20 border border-white/10'
                    : 'text-slate-300 border border-transparent',
                )}
              >
                <Icon className="h-5 w-5 text-violet-300" />
                {!collapsed && <span>{label}</span>}
              </NavLink>
            )
          })}
        </nav>
      </div>

      <div className="p-4">
        <button
          onClick={onToggle}
          className="glass-panel flex w-full items-center justify-center gap-2 rounded-xl px-3 py-2 text-sm text-slate-200 hover:border-white/30 transition-colors"
        >
          {collapsed ? (
            <>
              <PanelLeftOpen className="h-5 w-5" /> {!collapsed && <span>Déplier</span>}
            </>
          ) : (
            <>
              <PanelLeftClose className="h-5 w-5" /> <span>Réduire</span>
            </>
          )}
        </button>
      </div>
    </aside>
  )
}

function AppHeader() {
  return (
    <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
      <div>
        <p className="text-xs uppercase tracking-[0.35em] text-muted">Dark Fantasy UI</p>
        <h1 className="title-accent mt-2 text-3xl sm:text-4xl">Campaign Manager</h1>
        <p className="text-muted">Organisez vos PNJs, lieux et artefacts en un coup d’œil.</p>
      </div>
      <div className="glass-panel rounded-2xl px-4 py-3 flex items-center gap-3 border border-primary/30 shadow-glow">
        <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-primary to-secondary grid place-items-center">
          <Wand2 className="h-5 w-5 text-foreground" />
        </div>
        <div>
          <p className="text-sm text-foreground">Mode Local-First</p>
          <p className="text-xs text-emerald-300">Données persistées sur cet appareil</p>
        </div>
      </div>
    </div>
  )
}

function Field({
  label,
  children,
}: {
  label: string
  children: React.ReactNode
}) {
  return (
    <label className="flex flex-col gap-2 text-sm text-slate-200">
      <span className="text-xs uppercase tracking-[0.25em] text-slate-500">{label}</span>
      {children}
    </label>
  )
}

function Input(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={cn(
        'w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-slate-100 placeholder:text-slate-500 focus:border-violet-500/50 focus:outline-none',
        props.className,
      )}
    />
  )
}

function Textarea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      {...props}
      className={cn(
        'w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-slate-100 placeholder:text-slate-500 focus:border-violet-500/50 focus:outline-none',
        props.className,
      )}
    />
  )
}

function Select(props: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      {...props}
      className={cn(
        'w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-slate-100 focus:border-violet-500/50 focus:outline-none',
        props.className,
      )}
    />
  )
}

function Modal({
  title,
  onClose,
  children,
}: {
  title: string
  onClose: () => void
  children: React.ReactNode
}) {
  const content = (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-md" onClick={onClose} />
      <div className="relative w-full max-w-xl rounded-2xl border border-white/10 bg-slate-900/90 p-6 shadow-2xl shadow-violet-500/10">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Sparkles className="h-5 w-5 text-violet-300" />
            <p className="font-display text-lg text-white">{title}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-sm text-slate-200 hover:border-violet-400/50"
          >
            Fermer
          </button>
        </div>
        {children}
      </div>
    </div>
  )

  if (typeof document === 'undefined') return content
  return createPortal(content, document.body)
}

function Dashboard() {
  const { npcs, pcs, locations, items } = useCampaignStore()

  const stats = [
    { label: 'PNJs suivis', value: npcs.length, accent: 'from-violet-500/70 to-violet-300/60', icon: Users2 },
    { label: 'PJs actifs', value: pcs.length, accent: 'from-emerald-500/70 to-emerald-300/60', icon: Sparkles },
    { label: 'Lieux explorés', value: locations.length, accent: 'from-amber-500/70 to-yellow-400/60', icon: MapPin },
    { label: 'Objets rares', value: items.filter((item) => item.rarity !== 'common').length, accent: 'from-cyan-500/70 to-blue-400/60', icon: Package },
  ]

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-3 xl:grid-cols-4">
        {stats.map(({ label, value, accent, icon: Icon }) => (
          <div
            key={label}
            className="glass-panel rounded-2xl border border-border px-4 py-5 shadow-glow"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className={cn('h-11 w-11 rounded-xl bg-gradient-to-br', accent, 'grid place-items-center')}>
                  <Icon className="h-5 w-5 text-slate-50" />
                </div>
                <p className="text-sm text-slate-300">{label}</p>
              </div>
              <p className="font-display text-3xl text-white">{value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="glass-panel rounded-2xl border border-border p-6 shadow-glow">
        <div className="flex items-center gap-3 mb-3">
          <Swords className="h-5 w-5 text-violet-300" />
          <p className="text-foreground font-display text-lg">Rapide briefing</p>
        </div>
        <p className="text-muted leading-relaxed">
          Survolez vos protagonistes, repérez où ils se cachent et quels artefacts ils gardent. Une base pour orchestrer
          vos intrigues avant la prochaine session.
        </p>
      </div>
    </div>
  )
}

function CharacterCards({
  characters,
  locations,
  onEdit,
  onDelete,
}: {
  characters: (NPC | PlayerCharacter)[]
  locations: Location[]
  onEdit: (id: string) => void
  onDelete: (id: string) => void
}) {
  const locationById = useMemo(
    () => Object.fromEntries(locations.map((loc) => [loc.id, loc])),
    [locations],
  )

  const container = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.08 } },
  }

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] } },
  }

  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="show"
      className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3"
    >
      {characters.map((npc) => (
        <motion.div
          key={npc.id}
          variants={item}
              className="glass-panel overflow-hidden rounded-2xl border border-border shadow-glow ring-1 ring-border/40"
        >
      <div className="relative h-44 w-full overflow-hidden">
            <img src={npc.imageUrl} alt={npc.name} className="h-full w-full object-cover" loading="lazy" />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/10 to-transparent" />
            <div className="absolute bottom-3 left-3 flex items-center gap-2">
              {'status' in npc ? (
                <span
                  className={cn(
                    'rounded-full border px-3 py-1 text-xs font-medium backdrop-blur',
                    statusColors[npc.status],
                  )}
                >
                  {npc.status === 'friend'
                    ? 'Allié'
                    : npc.status === 'foe'
                      ? 'Ennemi'
                      : 'Neutre'}
                </span>
              ) : (
                <span className="rounded-full border border-emerald-400/40 bg-emerald-500/15 px-3 py-1 text-xs font-medium text-emerald-200 backdrop-blur">
                  PJ
                </span>
              )}
              <span className="text-xs text-slate-200/90">
                {locationById[npc.locationId]?.name ?? 'Lieu inconnu'}
              </span>
            </div>
          </div>
          <div className="space-y-3 p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-display text-xl text-white leading-tight">{npc.name}</p>
                <p className="text-xs uppercase tracking-[0.3em] text-slate-400">
                  {npc.race} • {npc.class}
                  {'level' in npc ? ` • niv. ${npc.level}` : ''}
                </p>
              </div>
                <div className="rounded-lg bg-card px-3 py-2 text-xs text-muted border border-border">
                  {npc.tags[0]}
                </div>
            </div>

            <p className="text-sm text-slate-300 leading-relaxed">{npc.description}</p>

            <div className="flex flex-wrap gap-2">
              {npc.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-primary/40 bg-primary/15 px-3 py-1 text-xs text-primary"
                >
                  {tag}
                </span>
              ))}
            </div>

            <div className="flex items-center justify-between">
              <button
                onClick={() => onEdit(npc.id)}
                  className="text-xs text-primary hover:text-foreground"
                >
                  Éditer
                </button>
                <button
                  onClick={() => onDelete(npc.id)}
                  className="text-xs text-rose-300 hover:text-rose-100"
                >
                  Supprimer
                </button>
            </div>
          </div>
        </motion.div>
      ))}
    </motion.div>
  )
}

function CharacterModal({
  kind,
  initial,
  locations,
  onSave,
  onClose,
}: {
  kind: CharacterKind
  initial?: Partial<NPC & PlayerCharacter>
  locations: Location[]
  onSave: (data: NPC | PlayerCharacter) => void
  onClose: () => void
}) {
  const [form, setForm] = useState({
    name: initial?.name ?? '',
    description: initial?.description ?? '',
    imageUrl: initial?.imageUrl ?? '',
    tags: (initial?.tags ?? []).join(', '),
    race: initial?.race ?? '',
    class: initial?.class ?? '',
    status: 'status' in (initial ?? {}) ? (initial as NPC).status : 'friend',
    level: 'level' in (initial ?? {}) ? String((initial as PlayerCharacter).level) : '5',
    locationId: initial?.locationId ?? locations[0]?.id ?? '',
  })

  const submit = () => {
    const base = {
      id: initial?.id ?? createId(),
      name: form.name,
      description: form.description,
      imageUrl: form.imageUrl,
      tags: form.tags.split(',').map((t) => t.trim()).filter(Boolean),
      race: form.race,
      class: form.class,
      locationId: form.locationId,
    }

    if (kind === 'npc') {
      onSave({ ...base, status: form.status as NPC['status'] } as NPC)
    } else {
      onSave({ ...base, level: Number(form.level || 1) } as PlayerCharacter)
    }
    onClose()
  }

  return (
    <Modal title={kind === 'npc' ? 'PNJ' : 'PJ'} onClose={onClose}>
      <div className="space-y-4">
        <Field label="Nom">
          <Input
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
          />
        </Field>
        <Field label="Description">
          <Textarea
            rows={3}
            value={form.description}
            onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
          />
        </Field>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Race">
            <Input value={form.race} onChange={(e) => setForm((f) => ({ ...f, race: e.target.value }))} />
          </Field>
          <Field label="Classe">
            <Input value={form.class} onChange={(e) => setForm((f) => ({ ...f, class: e.target.value }))} />
          </Field>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {kind === 'npc' ? (
            <Field label="Statut">
              <Select value={form.status} onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))}>
                <option value="friend">Allié</option>
                <option value="neutral">Neutre</option>
                <option value="foe">Ennemi</option>
              </Select>
            </Field>
          ) : (
            <Field label="Niveau">
              <Input
                type="number"
                min={1}
                value={form.level}
                onChange={(e) => setForm((f) => ({ ...f, level: e.target.value }))}
              />
            </Field>
          )}
          <Field label="Lieu">
            <Select
              value={form.locationId}
              onChange={(e) => setForm((f) => ({ ...f, locationId: e.target.value }))}
            >
              {locations.map((loc) => (
                <option key={loc.id} value={loc.id}>
                  {loc.name}
                </option>
              ))}
            </Select>
          </Field>
        </div>
        <Field label="Tags (séparés par des virgules)">
          <Input
            value={form.tags}
            onChange={(e) => setForm((f) => ({ ...f, tags: e.target.value }))}
          />
        </Field>
        <Field label="Image (URL)">
          <Input
            value={form.imageUrl}
            onChange={(e) => setForm((f) => ({ ...f, imageUrl: e.target.value }))}
          />
        </Field>

        <div className="flex justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-white/10 px-4 py-2 text-sm text-slate-300 hover:border-white/30"
          >
            Annuler
          </button>
          <button
            type="button"
            onClick={submit}
            className="rounded-xl bg-gradient-to-r from-violet-600 to-amber-500 px-4 py-2 text-sm font-medium text-slate-100 shadow-glow"
          >
            Sauvegarder
          </button>
        </div>
      </div>
    </Modal>
  )
}

function LocationModal({
  initial,
  onSave,
  onClose,
}: {
  initial?: Location
  onSave: (loc: Location) => void
  onClose: () => void
}) {
  const [form, setForm] = useState({
    name: initial?.name ?? '',
    description: initial?.description ?? '',
    imageUrl: initial?.imageUrl ?? '',
    tags: (initial?.tags ?? []).join(', '),
    type: initial?.type ?? 'city',
  })

  const submit = () => {
    onSave({
      id: initial?.id ?? createId(),
      name: form.name,
      description: form.description,
      imageUrl: form.imageUrl,
      tags: form.tags.split(',').map((t) => t.trim()).filter(Boolean),
      type: form.type as Location['type'],
    })
    onClose()
  }

  return (
    <Modal title="Lieu" onClose={onClose}>
      <div className="space-y-4">
        <Field label="Nom">
          <Input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} />
        </Field>
        <Field label="Description">
          <Textarea
            rows={3}
            value={form.description}
            onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
          />
        </Field>
        <Field label="Type">
          <Select value={form.type} onChange={(e) => setForm((f) => ({ ...f, type: e.target.value }))}>
            <option value="city">Cité</option>
            <option value="dungeon">Donjon</option>
            <option value="tavern">Taverne</option>
          </Select>
        </Field>
        <Field label="Tags">
          <Input value={form.tags} onChange={(e) => setForm((f) => ({ ...f, tags: e.target.value }))} />
        </Field>
        <Field label="Image (URL)">
          <Input value={form.imageUrl} onChange={(e) => setForm((f) => ({ ...f, imageUrl: e.target.value }))} />
        </Field>
        <div className="flex justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-white/10 px-4 py-2 text-sm text-slate-300 hover:border-white/30"
          >
            Annuler
          </button>
          <button
            type="button"
            onClick={submit}
            className="rounded-xl bg-gradient-to-r from-violet-600 to-amber-500 px-4 py-2 text-sm font-medium text-slate-100 shadow-glow"
          >
            Sauvegarder
          </button>
        </div>
      </div>
    </Modal>
  )
}

function ItemModal({
  initial,
  onSave,
  onClose,
  owners,
}: {
  initial?: Item
  onSave: (item: Item) => void
  onClose: () => void
  owners: (NPC | PlayerCharacter)[]
}) {
  const [form, setForm] = useState({
    name: initial?.name ?? '',
    description: initial?.description ?? '',
    imageUrl: initial?.imageUrl ?? '',
    tags: (initial?.tags ?? []).join(', '),
    quantity: String(initial?.quantity ?? 1),
    rarity: initial?.rarity ?? 'common',
    ownerId: initial?.ownerId ?? owners[0]?.id ?? '',
  })

  const submit = () => {
    onSave({
      id: initial?.id ?? createId(),
      name: form.name,
      description: form.description,
      imageUrl: form.imageUrl,
      tags: form.tags.split(',').map((t) => t.trim()).filter(Boolean),
      quantity: Number(form.quantity || 1),
      rarity: form.rarity as Item['rarity'],
      ownerId: form.ownerId,
    })
    onClose()
  }

  return (
    <Modal title="Objet" onClose={onClose}>
      <div className="space-y-4">
        <Field label="Nom">
          <Input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} />
        </Field>
        <Field label="Description">
          <Textarea
            rows={3}
            value={form.description}
            onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
          />
        </Field>
        <Field label="Tags">
          <Input value={form.tags} onChange={(e) => setForm((f) => ({ ...f, tags: e.target.value }))} />
        </Field>
        <div className="grid gap-3 sm:grid-cols-3">
          <Field label="Quantité">
            <Input
              type="number"
              min={0}
              value={form.quantity}
              onChange={(e) => setForm((f) => ({ ...f, quantity: e.target.value }))}
            />
          </Field>
          <Field label="Rareté">
            <Select value={form.rarity} onChange={(e) => setForm((f) => ({ ...f, rarity: e.target.value }))}>
              <option value="common">Commun</option>
              <option value="uncommon">Inhabituel</option>
              <option value="rare">Rare</option>
              <option value="epic">Épique</option>
              <option value="legendary">Légendaire</option>
            </Select>
          </Field>
          <Field label="Porteur">
            <Select value={form.ownerId} onChange={(e) => setForm((f) => ({ ...f, ownerId: e.target.value }))}>
              {owners.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.name}
                </option>
              ))}
            </Select>
          </Field>
        </div>
        <Field label="Image (URL)">
          <Input value={form.imageUrl} onChange={(e) => setForm((f) => ({ ...f, imageUrl: e.target.value }))} />
        </Field>

        <div className="flex justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-white/10 px-4 py-2 text-sm text-slate-300 hover:border-white/30"
          >
            Annuler
          </button>
          <button
            type="button"
            onClick={submit}
            className="rounded-xl bg-gradient-to-r from-violet-600 to-amber-500 px-4 py-2 text-sm font-medium text-slate-100 shadow-glow"
          >
            Sauvegarder
          </button>
        </div>
      </div>
    </Modal>
  )
}

function NpcsPage({
  onAdd,
  onEdit,
  onDelete,
}: {
  onAdd: (kind: CharacterKind) => void
  onEdit: (kind: CharacterKind, id: string) => void
  onDelete: (kind: CharacterKind, id: string) => void
}) {
  const { npcs, pcs, locations } = useCampaignStore()

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Sparkles className="h-5 w-5 text-violet-300" />
        <p className="font-display text-xl text-white">Personnages</p>
        <span className="text-sm text-slate-400">PJs et PNJs clés de la campagne</span>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button
          onClick={() => onAdd('pc')}
          className="rounded-xl border border-emerald-400/40 bg-emerald-500/10 px-4 py-2 text-sm text-emerald-100 hover:border-emerald-300/60"
        >
          + Ajouter un PJ
        </button>
        <button
          onClick={() => onAdd('npc')}
          className="rounded-xl border border-violet-400/40 bg-violet-500/10 px-4 py-2 text-sm text-violet-100 hover:border-violet-300/60"
        >
          + Ajouter un PNJ
        </button>
      </div>

      <p className="text-xs uppercase tracking-[0.3em] text-slate-500">PJs</p>
      <CharacterCards
        characters={pcs}
        locations={locations}
        onEdit={(id) => onEdit('pc', id)}
        onDelete={(id) => onDelete('pc', id)}
      />

      <p className="text-xs uppercase tracking-[0.3em] text-slate-500">PNJs</p>
      <CharacterCards
        characters={npcs}
        locations={locations}
        onEdit={(id) => onEdit('npc', id)}
        onDelete={(id) => onDelete('npc', id)}
      />
    </div>
  )
}

function PlaceholderPage({ title, description }: { title: string; description: string }) {
  return (
    <div className="glass-panel rounded-2xl border border-white/10 p-6 shadow-glow">
      <div className="flex items-center gap-3 mb-2">
        <Sparkles className="h-5 w-5 text-violet-300" />
        <p className="font-display text-lg text-white">{title}</p>
      </div>
      <p className="text-slate-400">{description}</p>
    </div>
  )
}

export default function App() {
  const [collapsed, setCollapsed] = useState(false)
  const {
    theme,
    npcs,
    pcs,
    locations,
    items,
    addNPC,
    updateNPC,
    deleteNPC,
    addPC,
    updatePC,
    deletePC,
    addLocation,
    updateLocation,
    deleteLocation,
    addItem,
    updateItem,
    deleteItem,
  } = useCampaignStore()

  const [characterModal, setCharacterModal] = useState<{ kind: CharacterKind; id?: string } | null>(null)
  const [locationModal, setLocationModal] = useState<{ id?: string } | null>(null)
  const [itemModal, setItemModal] = useState<{ id?: string } | null>(null)

  const allOwners = [...pcs, ...npcs]

  return (
    <div className="relative min-h-screen bg-background text-foreground" data-theme={theme}>
      <div className="absolute inset-0 bg-starfield opacity-60" />
      <div className="relative z-10 flex">
        <Sidebar collapsed={collapsed} onToggle={() => setCollapsed((c) => !c)} />
        <main className="flex-1 px-4 py-6 sm:px-8 sm:py-10">
          <AppHeader />
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route
              path="/npcs"
              element={
                <NpcsPage
                  onAdd={(kind) => setCharacterModal({ kind })}
                  onEdit={(kind, id) => setCharacterModal({ kind, id })}
                  onDelete={(kind, id) =>
                    kind === 'npc' ? deleteNPC(id) : deletePC(id)
                  }
                />
              }
            />
            <Route
              path="/map"
              element={
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Map className="h-5 w-5 text-amber-300" />
                      <p className="font-display text-xl text-white">Lieux</p>
                      <span className="text-sm text-slate-400">Ajoutez vos repaires, tavernes et donjons.</span>
                    </div>
                    <button
                      onClick={() => setLocationModal({})}
                      className="rounded-xl border border-amber-400/40 bg-amber-500/10 px-4 py-2 text-sm text-amber-100 hover:border-amber-300/60"
                    >
                      + Ajouter un lieu
                    </button>
                  </div>

                  <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                    {locations.map((loc) => (
                      <div
                        key={loc.id}
                        className="glass-panel overflow-hidden rounded-2xl border border-white/10 shadow-glow"
                      >
                        <div className="h-40 overflow-hidden">
                          <img src={loc.imageUrl} alt={loc.name} className="h-full w-full object-cover" />
                        </div>
                        <div className="space-y-3 p-4">
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <p className="font-display text-xl text-white leading-tight">{loc.name}</p>
                              <p className="text-xs uppercase tracking-[0.3em] text-slate-500">{loc.type}</p>
                            </div>
                            <div className="rounded-lg bg-white/5 px-3 py-2 text-xs text-slate-300 border border-white/10">
                              {loc.tags[0]}
                            </div>
                          </div>
                          <p className="text-sm text-slate-300 leading-relaxed">{loc.description}</p>
                          <div className="flex flex-wrap gap-2">
                            {loc.tags.map((tag) => (
                              <span
                                key={tag}
                                className="rounded-full border border-amber-500/30 bg-amber-500/15 px-3 py-1 text-xs text-amber-100"
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                          <div className="flex justify-between text-xs">
                            <button
                              onClick={() => setLocationModal({ id: loc.id })}
                              className="text-amber-200 hover:text-amber-100"
                            >
                              Éditer
                            </button>
                            <button
                              onClick={() => deleteLocation(loc.id)}
                              className="text-rose-200 hover:text-rose-100"
                            >
                              Supprimer
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              }
            />
            <Route
              path="/inventory"
              element={
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Package className="h-5 w-5 text-cyan-300" />
                      <p className="font-display text-xl text-white">Inventaire</p>
                      <span className="text-sm text-slate-400">Suivez vos artefacts et qui les transporte.</span>
                    </div>
                    <button
                      onClick={() => setItemModal({})}
                      className="rounded-xl border border-cyan-400/40 bg-cyan-500/10 px-4 py-2 text-sm text-cyan-100 hover:border-cyan-300/60"
                    >
                      + Ajouter un objet
                    </button>
                  </div>

                  <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                    {items.map((item) => {
                      const owner = allOwners.find((c) => c.id === item.ownerId)
                      return (
                        <div
                          key={item.id}
                          className="glass-panel rounded-2xl border border-white/10 p-4 shadow-glow"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <p className="font-display text-xl text-white leading-tight">{item.name}</p>
                              <p className="text-xs uppercase tracking-[0.3em] text-slate-500">{item.rarity}</p>
                            </div>
                            <div className="rounded-lg bg-white/5 px-3 py-2 text-xs text-slate-300 border border-white/10">
                              x{item.quantity}
                            </div>
                          </div>
                          <div className="mt-3 h-32 overflow-hidden rounded-xl border border-white/5">
                            <img src={item.imageUrl} alt={item.name} className="h-full w-full object-cover" />
                          </div>
                          <p className="mt-3 text-sm text-slate-300 leading-relaxed">{item.description}</p>
                          <div className="mt-3 flex flex-wrap gap-2">
                            {item.tags.map((tag) => (
                              <span
                                key={tag}
                                className="rounded-full border border-cyan-500/30 bg-cyan-500/15 px-3 py-1 text-xs text-cyan-100"
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                          <p className="mt-3 text-xs text-slate-400">
                            Porteur : <span className="text-slate-200">{owner?.name ?? 'Inconnu'}</span>
                          </p>
                          <div className="mt-3 flex justify-between text-xs">
                            <button
                              onClick={() => setItemModal({ id: item.id })}
                              className="text-cyan-200 hover:text-cyan-100"
                            >
                              Éditer
                            </button>
                            <button
                              onClick={() => deleteItem(item.id)}
                              className="text-rose-200 hover:text-rose-100"
                            >
                              Supprimer
                            </button>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              }
            />
            <Route
              path="/journal"
              element={<JournalView />}
            />
            <Route path="/relations" element={<RelationshipGraph />} />
          </Routes>
        </main>
      </div>

      {characterModal && (
        <CharacterModal
          kind={characterModal.kind}
          locations={locations}
          initial={
            characterModal.kind === 'npc'
              ? npcs.find((n) => n.id === characterModal.id)
              : pcs.find((p) => p.id === characterModal.id)
          }
          onSave={(data) => {
            if (characterModal.kind === 'npc') {
              characterModal.id ? updateNPC(data as NPC) : addNPC(data as NPC)
            } else {
              characterModal.id ? updatePC(data as PlayerCharacter) : addPC(data as PlayerCharacter)
            }
          }}
          onClose={() => setCharacterModal(null)}
        />
      )}

      {locationModal && (
        <LocationModal
          initial={locations.find((l) => l.id === locationModal.id)}
          onSave={(loc) => {
            locationModal.id ? updateLocation(loc) : addLocation(loc)
          }}
          onClose={() => setLocationModal(null)}
        />
      )}

      {itemModal && (
        <ItemModal
          owners={allOwners}
          initial={items.find((i) => i.id === itemModal.id)}
          onSave={(it) => {
            itemModal.id ? updateItem(it) : addItem(it)
          }}
          onClose={() => setItemModal(null)}
        />
      )}
    </div>
  )
}
