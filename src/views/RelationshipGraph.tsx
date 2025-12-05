import React, { useMemo, useState, useCallback } from 'react'
import ReactFlow, {
  Background,
  BackgroundVariant,
  Controls,
  Handle,
  MarkerType,
  Position,
  type Edge,
  type Node,
  type NodeProps,
  type ReactFlowInstance,
} from 'reactflow'
import 'reactflow/dist/style.css'
// Assure-toi que ces chemins sont corrects selon ta structure de dossiers
import { useCampaignStore } from '../store/campaignStore' // ou '../store'
import type { NPC, Relationship } from '../types'
import { GitBranch } from 'lucide-react'
import { cn } from '../lib/utils' // L'IMPORT QUI MANQUAIT

// --- CONFIGURATION DES NOEUDS ---

type NPCNodeData = {
  npc: NPC
}

const statusGlow: Record<NPC['status'], string> = {
  friend: 'ring-emerald-400/70 shadow-[0_0_30px_rgba(52,211,153,0.35)]',
  foe: 'ring-rose-500/70 shadow-[0_0_30px_rgba(244,63,94,0.35)]',
  neutral: 'ring-slate-400/60 shadow-[0_0_26px_rgba(148,163,184,0.35)]',
}

function NPCNode({ data, selected }: NodeProps<NPCNodeData>) {
  const npc = data?.npc
  if (!npc) return null
  
  // Sécurité si le statut n'est pas défini
  const status = npc.status || 'neutral'
  const border = statusGlow[status] ?? statusGlow.neutral
  const initial = npc.name?.[0]?.toUpperCase() ?? '?'

  return (
    <div className="group relative">
      <Handle type="source" position={Position.Top} className="opacity-0" />
      <Handle type="target" position={Position.Bottom} className="opacity-0" />
      
      <div
        className={cn(
          'relative h-20 w-20 rounded-full ring-2 transition-all duration-300',
          'bg-slate-900/90 border border-white/10 overflow-hidden cursor-pointer',
          border,
          selected && 'scale-105 ring-4'
        )}
      >
        {npc.imageUrl ? (
          <img src={npc.imageUrl} alt={npc.name} className="h-full w-full object-cover" />
        ) : (
          <div className="grid h-full w-full place-items-center bg-slate-800 text-2xl text-slate-100 font-serif">
            {initial}
          </div>
        )}
      </div>

      <div className="pointer-events-none absolute left-1/2 top-[110%] z-20 w-max -translate-x-1/2 rounded-lg border border-white/10 bg-slate-950/90 px-3 py-2 text-center opacity-0 shadow-xl transition-opacity duration-200 group-hover:opacity-100">
        <p className="text-sm font-bold text-slate-100 font-serif">{npc.name}</p>
        <p className="text-xs text-slate-400 uppercase tracking-wider">{npc.race}</p>
      </div>
    </div>
  )
}

// --- CONFIGURATION DES LIENS ---

const edgeStyles = (type: Relationship['type']) => {
  const t = type?.toLowerCase() || 'neutral'
  if (t === 'love') return { stroke: '#ec4899', animated: true }
  if (t === 'hate') return { stroke: '#ef4444', strokeDasharray: '5 5' }
  if (t === 'trade') return { stroke: '#f59e0b' }
  if (t === 'family') return { stroke: '#6366f1' }
  return { stroke: '#64748b' }
}

// --- COMPOSANT PRINCIPAL ---

export default function RelationshipGraph() {
  const { npcs, relationships } = useCampaignStore()
  const relationTypes: Relationship['type'][] = ['love', 'hate', 'family', 'trade']
  const [selectedTypes, setSelectedTypes] = useState<Set<Relationship['type']>>(new Set(relationTypes))
  const [hideIsolated, setHideIsolated] = useState(true)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [rfInstance, setRfInstance] = useState<ReactFlowInstance | null>(null)
  const selectedNpc = useMemo(() => npcs.find((n) => n.id === selectedId), [npcs, selectedId])

  const { nodes, edges } = useMemo(() => {
    const filteredRelations = relationships.filter((rel) => selectedTypes.has(rel.type))
    if (!npcs.length) return { nodes: [], edges: [] }

    const radius = 250
    const centerX = 400 
    const centerY = 300
    
    const nodes: Node<NPCNodeData>[] = npcs.map((npc, index) => {
      const angle = (index / Math.max(npcs.length, 1)) * 2 * Math.PI
      return {
        id: npc.id,
        type: 'npcNode',
        position: {
          x: centerX + radius * Math.cos(angle),
          y: centerY + radius * Math.sin(angle),
        },
        data: { npc },
      }
    })

    const edges: Edge[] = filteredRelations.map((rel, idx) => {
      const styles = edgeStyles(rel.type)
      return {
        id: `rel-${idx}`,
        source: rel.sourceId,
        target: rel.targetId,
        type: 'smoothstep',
        animated: styles.animated,
        style: { stroke: styles.stroke, strokeWidth: 2, strokeDasharray: styles.strokeDasharray },
        markerEnd: { type: MarkerType.ArrowClosed, color: styles.stroke },
        label: rel.type.toUpperCase(),
        labelStyle: { fill: '#e2e8f0', fontSize: 10, fontWeight: 600 },
        labelBgStyle: { fill: 'rgba(15,23,42,0.7)', stroke: 'rgba(255,255,255,0.08)' },
        labelBgPadding: [6, 3],
        labelBgBorderRadius: 10,
      }
    })

    const connectedIds = new Set(edges.flatMap((e) => [e.source, e.target]))
    const filteredNodes = hideIsolated ? nodes.filter((n) => connectedIds.has(n.id)) : nodes

    return { nodes: filteredNodes, edges }
  }, [npcs, relationships, selectedTypes, hideIsolated])

  const nodeTypes = useMemo(() => ({ npcNode: NPCNode }), [])

  const toggleType = (type: Relationship['type']) => {
    setSelectedTypes((prev) => {
      const next = new Set(prev)
      next.has(type) ? next.delete(type) : next.add(type)
      return next
    })
  }

  const resetView = useCallback(() => {
    if (rfInstance) {
      rfInstance.fitView({ duration: 500, padding: 0.2 })
    }
  }, [rfInstance])

  return (
    <div className="flex flex-col h-full w-full gap-4 p-4">
      <div className="flex items-center gap-3">
        <GitBranch className="h-6 w-6 text-violet-400" />
        <div>
          <h2 className="text-xl font-serif text-slate-100">Toile Relationnelle</h2>
          <p className="text-sm text-slate-400">Visualisez les connexions invisibles.</p>
        </div>
      </div>

      <div className="glass-panel flex flex-wrap items-center gap-3 rounded-xl border border-white/10 px-4 py-3">
        <div className="flex items-center gap-2">
          {relationTypes.map((type) => (
            <button
              key={type}
              onClick={() => toggleType(type)}
              className={cn(
                'rounded-full border px-3 py-1 text-xs uppercase tracking-wide transition',
                selectedTypes.has(type)
                  ? 'border-violet-400/60 bg-violet-500/15 text-violet-100'
                  : 'border-white/10 bg-white/5 text-slate-400',
              )}
            >
              {type}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2 text-sm text-slate-300">
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={hideIsolated}
              onChange={(e) => setHideIsolated(e.target.checked)}
              className="h-4 w-4 accent-violet-500"
            />
            Masquer isolés
          </label>
          <button
            onClick={resetView}
            className="rounded-lg border border-white/10 bg-white/5 px-3 py-1 text-xs text-slate-200 hover:border-violet-400/50"
          >
            Recentrer
          </button>
        </div>
      </div>

      {selectedNpc && (
        <div className="glass-panel flex items-center gap-3 rounded-xl border border-white/10 px-4 py-3 text-sm text-slate-200">
          <div className="h-12 w-12 overflow-hidden rounded-full border border-white/10">
            {selectedNpc.imageUrl ? (
              <img src={selectedNpc.imageUrl} alt={selectedNpc.name} className="h-full w-full object-cover" />
            ) : (
              <div className="grid h-full w-full place-items-center bg-slate-800 text-lg font-serif">
                {selectedNpc.name[0]}
              </div>
            )}
          </div>
          <div>
            <p className="font-semibold text-white">{selectedNpc.name}</p>
            <p className="text-xs uppercase tracking-wider text-slate-400">{selectedNpc.race} • {selectedNpc.class}</p>
          </div>
        </div>
      )}

      <div className="relative w-full h-[600px] overflow-hidden rounded-xl border border-white/10 bg-slate-950 shadow-inner">
        {nodes.length > 0 ? (
          <ReactFlow
            nodes={nodes}
            edges={edges}
            nodeTypes={nodeTypes}
            fitView
            attributionPosition="bottom-right"
            nodesDraggable
            nodesConnectable={false}
            onNodeClick={(_, node) => setSelectedId(node.id)}
            onInit={(instance) => setRfInstance(instance)}
          >
            <Background variant={BackgroundVariant.Dots} gap={20} size={1} color="#334155" />
            <Controls className="bg-slate-800 border-slate-700 fill-slate-200" />
          </ReactFlow>
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center text-slate-500">
            <p>Aucune donnée à afficher.</p>
            <p className="text-sm">Vos notes sont vides pour l'instant.</p>
          </div>
        )}
      </div>
    </div>
  )
}
