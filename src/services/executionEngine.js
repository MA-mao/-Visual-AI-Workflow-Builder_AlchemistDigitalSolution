import { NODE_DEFS } from '../constants/nodeCatalog'

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
const randomBetween = (min, max) => Math.floor(min + Math.random() * (max - min))

const SAMPLE_FIELDS = {
  name: 'Ayesha Khan',
  email: 'ayesha@example.com',
  message: 'Hello from the form',
}

export function resolveTemplate(value, context) {
  if (typeof value !== 'string') return value
  return value.replace(/\{\{\s*([\w.]+)\s*\}\}/g, (_, path) => {
    const found = path.split('.').reduce((obj, key) => (obj == null ? undefined : obj[key]), context)
    if (found === undefined || found === null) return ''
    return typeof found === 'object' ? JSON.stringify(found) : String(found)
  })
}

export function resolveConfig(value, context) {
  if (Array.isArray(value)) return value.map((v) => resolveConfig(v, context))
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, resolveConfig(v, context)]))
  }
  return resolveTemplate(value, context)
}

function evaluateCondition({ field, operator, value }) {
  const left = String(field)
  const right = String(value)
  if (operator === 'contains') return left.toLowerCase().includes(right.toLowerCase())
  if (operator === 'greater_than') return Number(left) > Number(right)
  return left === right
}

function simulateNode(kind, input) {
  switch (kind) {
    case 'webhook': {
      try {
        return { headers: { 'content-type': 'application/json' }, body: JSON.parse(input.samplePayload) }
      } catch {
        throw new Error('Sample payload is not valid JSON')
      }
    }
    case 'manual':
  return { timestamp: new Date().toISOString(), triggeredBy: 'manual' }
    case 'cron':
      return { timestamp: new Date().toISOString(), expression: input.expression, timezone: input.timezone }
    case 'form': {
      const fields = Object.fromEntries(
        input.fields
          .split(',')
          .map((f) => f.trim())
          .filter(Boolean)
          .map((f) => [f, SAMPLE_FIELDS[f] || `sample ${f}`]),
      )
      return { form: input.formName, fields }
    }
    case 'gemini':
      return {
        output: `Simulated ${input.model} reply (qualified): ${input.userPrompt.slice(0, 90)}`,
        model: input.model,
        temperature: input.temperature,
        tokens: Math.ceil(input.userPrompt.length / 4),
      }
    case 'condition':
      return { field: input.field, operator: input.operator, value: input.value, result: evaluateCondition(input) }
    case 'mapper': {
      try {
        return { data: JSON.parse(input.mapping) }
      } catch {
        throw new Error('Mapping is not valid JSON')
      }
    }
    case 'email':
      return { status: 'sent', to: input.to, subject: input.subject, messageId: `msg_${Date.now().toString(36)}` }
    case 'http':
      if (!/^https?:\/\//i.test(input.url)) throw new Error('URL must start with http:// or https://')
      return {
        status: 200,
        statusText: 'OK',
        request: { method: input.method, url: input.url },
        body: { success: true },
      }
    case 'alert':
      return { status: 'delivered', channel: input.channel, recipient: input.recipient }
    default:
      throw new Error(`Unsupported node type: ${kind}`)
  }
}

export async function runWorkflow(workflow, { onNodeStatus, onEdgeState, onLog }) {
  const { nodes, edges } = workflow
  const byId = Object.fromEntries(nodes.map((n) => [n.id, n]))
  const startedAt = new Date().toISOString()
  const runStart = performance.now()
  const logs = []
  const context = {}
  const visited = new Set()
  let failed = false

  const triggers = nodes.filter((n) => NODE_DEFS[n.type].category === 'triggers')
  if (!triggers.length) {
    return { id: `run_${Date.now()}`, status: 'failed', error: 'Add at least one trigger node', startedAt, durationMs: 0, logs }
  }

  const queue = triggers.map((n) => n.id)

  while (queue.length) {
    const id = queue.shift()
    if (visited.has(id)) continue
    visited.add(id)

    const node = byId[id]
    const def = NODE_DEFS[node.type]
    const began = performance.now()
    onNodeStatus(id, 'running')
    await sleep(randomBetween(450, 950))

    const entry = {
      id: `${id}_${logs.length}`,
      nodeId: id,
      label: node.data.label,
      kind: node.type,
      startedAt: new Date().toISOString(),
      input: node.data.config,
      output: null,
      error: null,
    }

    try {
      const missing = def.required.find((f) => !String(node.data.config[f.key] ?? '').trim())
      if (missing) throw new Error(`Required field "${missing.label}" is empty`)

      const input = resolveConfig(node.data.config, context)
      entry.input = input
      const output = simulateNode(node.type, input)
      context[node.data.alias] = output
      entry.output = output
      entry.status = 'success'
      entry.durationMs = Math.round(performance.now() - began)
      onNodeStatus(id, 'success')
      logs.push(entry)
      onLog(entry)

      const outgoing = edges.filter(
        (e) => e.source === id && (node.type !== 'condition' || e.sourceHandle === String(output.result)),
      )
      for (const e of outgoing) {
        onEdgeState(e.id, 'active')
        await sleep(500)
        onEdgeState(e.id, 'done')
        queue.push(e.target)
      }
    } catch (error) {
      failed = true
      entry.status = 'error'
      entry.error = error.message
      entry.durationMs = Math.round(performance.now() - began)
      onNodeStatus(id, 'error')
      logs.push(entry)
      onLog(entry)
    }
  }

  return {
    id: `run_${Date.now()}`,
    status: failed ? 'failed' : 'success',
    startedAt,
    durationMs: Math.round(performance.now() - runStart),
    logs,
  }
}
