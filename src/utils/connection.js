import { NODE_DEFS } from '../constants/nodeCatalog'

const hasPath = (from, to, edges, seen = new Set()) => {
  if (from === to) return true
  if (seen.has(from)) return false
  seen.add(from)
  return edges.filter((e) => e.source === from).some((e) => hasPath(e.target, to, edges, seen))
}

export function validateConnection(connection, nodes, edges) {
  if (!connection.source || !connection.target) return 'Incomplete connection'
  if (connection.source === connection.target) return 'A node cannot connect to itself'

  const target = nodes.find((n) => n.id === connection.target)
  if (NODE_DEFS[target.data.kind].category === 'triggers') {
    return 'Triggers cannot receive inputs. They start the workflow.'
  }

  const duplicate = edges.some(
    (e) =>
      e.source === connection.source &&
      e.target === connection.target &&
      (e.sourceHandle ?? null) === (connection.sourceHandle ?? null),
  )
  if (duplicate) return 'This connection already exists'

  if (hasPath(connection.target, connection.source, edges)) return 'This connection would create a loop'
  return null
}
