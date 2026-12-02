import { NODE_DEFS } from '../constants/nodeCatalog'

export function getOutputPaths(node) {
  if (node.data.kind === 'webhook') {
    try {
      const payload = JSON.parse(node.data.config.samplePayload)
      if (payload && typeof payload === 'object' && !Array.isArray(payload)) {
        const keys = Object.keys(payload).map((k) => `body.${k}`)
        return keys.length ? keys : ['body']
      }
    } catch {
      return ['body']
    }
    return ['body']
  }
  return NODE_DEFS[node.data.kind].outputs
}

export function getUpstreamVariables(nodeId, nodes, edges) {
  const seen = new Set()
  const stack = [nodeId]
  const groups = []

  while (stack.length) {
    const current = stack.pop()
    edges
      .filter((e) => e.target === current)
      .forEach((e) => {
        if (seen.has(e.source)) return
        seen.add(e.source)
        stack.push(e.source)
        const source = nodes.find((n) => n.id === e.source)
        if (!source) return
        groups.push({
          alias: source.data.alias,
          label: source.data.label,
          paths: getOutputPaths(source).map((p) => `{{${source.data.alias}.${p}}}`),
        })
      })
  }
  return groups
}
