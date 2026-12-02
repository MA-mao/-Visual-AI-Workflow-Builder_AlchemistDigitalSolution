import { NODE_DEFS } from '../constants/nodeCatalog'

export const createId = (prefix) =>
  `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`

export const nextAlias = (kind, nodes) => {
  const base = NODE_DEFS[kind].alias
  const used = new Set(nodes.map((n) => n.data.alias))
  if (!used.has(base)) return base
  let i = 2
  while (used.has(`${base}_${i}`)) i += 1
  return `${base}_${i}`
}

export const createFlowNode = (kind, position, nodes) => ({
  id: createId(kind),
  type: 'workflow',
  position,
  data: {
    kind,
    label: NODE_DEFS[kind].label,
    alias: nextAlias(kind, nodes),
    config: NODE_DEFS[kind].defaults(),
  },
})

export const toFlowEdge = (e) => ({
  id: e.id || `e_${e.source}_${e.sourceHandle || 'out'}_${e.target}`,
  source: e.source,
  target: e.target,
  sourceHandle: e.sourceHandle ?? null,
  targetHandle: e.targetHandle ?? null,
  type: 'default',
})

export const serializeWorkflow = ({ id, name, isActive, nodes, edges }) => ({
  id,
  name,
  isActive,
  version: 1,
  updatedAt: new Date().toISOString(),
  nodes: nodes.map((n) => ({
    id: n.id,
    type: n.data.kind,
    position: { x: Math.round(n.position.x), y: Math.round(n.position.y) },
    data: { label: n.data.label, alias: n.data.alias, config: n.data.config },
  })),
  edges: edges.map((e) => ({
    id: e.id,
    source: e.source,
    target: e.target,
    sourceHandle: e.sourceHandle ?? null,
    targetHandle: e.targetHandle ?? null,
  })),
})

export const deserializeWorkflow = (wf) => ({
  id: wf.id,
  name: wf.name,
  isActive: Boolean(wf.isActive),
  nodes: wf.nodes.map((n) => ({
    id: n.id,
    type: 'workflow',
    position: n.position,
    data: { kind: n.type, label: n.data.label, alias: n.data.alias, config: n.data.config },
  })),
  edges: wf.edges.map(toFlowEdge),
})

export function assertWorkflowShape(wf) {
  if (!wf || typeof wf !== 'object') throw new Error('Invalid workflow file')
  if (typeof wf.name !== 'string') throw new Error('Workflow "name" is missing')
  if (!Array.isArray(wf.nodes) || !Array.isArray(wf.edges)) {
    throw new Error('Workflow must contain "nodes" and "edges" arrays')
  }
  const ids = new Set()
  wf.nodes.forEach((n) => {
    if (!n.id || !NODE_DEFS[n.type]) throw new Error(`Unknown node type: ${n.type}`)
    if (!n.position || !n.data || !n.data.config) throw new Error(`Node "${n.id}" is incomplete`)
    ids.add(n.id)
  })
  wf.edges.forEach((e) => {
    if (!ids.has(e.source) || !ids.has(e.target)) throw new Error('An edge points to a missing node')
  })
}
