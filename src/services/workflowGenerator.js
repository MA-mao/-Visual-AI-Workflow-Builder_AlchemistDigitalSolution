import { createFlowNode, createId, serializeWorkflow, toFlowEdge } from '../utils/graph'

const TRIGGER_PATTERNS = [
  ['cron', /every|daily|hourly|weekly|schedule|morning/],
  ['form', /form|submission|submits|sign.?up/],
]

const ACTION_PATTERNS = [
  ['email', /e-?mail/],
  ['alert', /whatsapp|slack|alert|notify/],
  ['http', /\bapi\b|http|crm|endpoint/],
]

const AI_PATTERN = /\bai\b|gemini|summar|classif|qualif|analy[sz]|draft|sentiment/
const CONDITION_PATTERN = /\bif\b|otherwise|\belse\b|depending|qualified/

const INPUT_REF = {
  webhook: '{{trigger.body.message}}',
  form: '{{trigger.fields.message}}',
  cron: '{{trigger.timestamp}}',
}

const EMAIL_TO = {
  webhook: '{{trigger.body.email}}',
  form: '{{trigger.fields.email}}',
  cron: 'team@example.com',
}

function configureAction(kind, text, triggerKind, content) {
  if (kind === 'email') {
    return { to: EMAIL_TO[triggerKind], subject: 'Update from your workflow', body: content }
  }
  if (kind === 'alert') {
    const slack = /slack/.test(text)
    return {
      channel: slack ? 'slack' : 'whatsapp',
      recipient: slack ? '#alerts' : '+923001234567',
      message: content,
    }
  }
  return {
    method: 'POST',
    url: 'https://api.example.com/webhook',
    headers: [{ key: 'Content-Type', value: 'application/json' }],
    body: JSON.stringify({ data: content }),
  }
}

export function generateWorkflow(prompt) {
  const text = prompt.toLowerCase()
  const triggerKind = TRIGGER_PATTERNS.find(([, pattern]) => pattern.test(text))?.[0] || 'webhook'
  const useAi = AI_PATTERN.test(text)
  const useCondition = CONDITION_PATTERN.test(text)
  let actions = ACTION_PATTERNS.filter(([, pattern]) => pattern.test(text)).map(([kind]) => kind)
  if (!actions.length) actions = ['alert']

  const nodes = []
  const edges = []
  const column = (index) => 60 + index * 330

  const add = (kind, x, y, config = {}) => {
    const node = createFlowNode(kind, { x, y }, nodes)
    node.data.config = { ...node.data.config, ...config }
    nodes.push(node)
    return node
  }

  const link = (from, to, handle = null) =>
    edges.push(toFlowEdge({ source: from.id, target: to.id, sourceHandle: handle }))

  let col = 0
  let last = add(triggerKind, column(col++), 140)
  let content = INPUT_REF[triggerKind]

  if (useAi) {
    const ai = add('gemini', column(col++), 140, {
      systemInstructions: 'You are a workflow assistant. Be concise.',
      userPrompt: `${prompt.trim()}\n\nInput: ${content}`,
      temperature: 0.4,
    })
    link(last, ai)
    last = ai
    content = '{{ai_node.output}}'
  }

  if (useCondition) {
    const condition = add('condition', column(col++), 140, {
      field: content,
      operator: 'contains',
      value: 'qualified',
    })
    link(last, condition)

    const fallback = actions[1] || (actions[0] === 'alert' ? 'email' : 'alert')
    const onTrue = add(actions[0], column(col), 20, configureAction(actions[0], text, triggerKind, content))
    const onFalse = add(fallback, column(col), 280, configureAction(fallback, text, triggerKind, content))
    link(condition, onTrue, 'true')
    link(condition, onFalse, 'false')
  } else {
    actions.forEach((kind) => {
      const action = add(kind, column(col++), 140, configureAction(kind, text, triggerKind, content))
      link(last, action)
      last = action
    })
  }

  return serializeWorkflow({
    id: createId('wf'),
    name: 'AI Generated Workflow',
    isActive: false,
    nodes,
    edges,
  })
}