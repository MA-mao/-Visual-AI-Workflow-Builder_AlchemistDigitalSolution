const node = (id, type, alias, x, y, label, config) => ({
  id,
  type,
  position: { x, y },
  data: { label, alias, config },
})

const edge = (source, target, sourceHandle = null) => ({
  id: `e_${source}_${sourceHandle || 'out'}_${target}`,
  source,
  target,
  sourceHandle,
  targetHandle: null,
})

export const TEMPLATES = [
  {
    id: 'tpl_lead_qualifier',
    name: 'AI Lead Qualifier & Email Responder',
    description: 'Qualifies inbound leads with Gemini, then emails or alerts the sales team.',
    isActive: false,
    nodes: [
      node('webhook_1', 'webhook', 'trigger', 40, 140, 'Webhook Listener', {
        samplePayload:
          '{\n  "name": "Ayesha Khan",\n  "email": "ayesha@example.com",\n  "company": "Acme Ltd",\n  "message": "We need an automation platform for 50 users."\n}',
      }),
      node('gemini_1', 'gemini', 'ai_node', 360, 140, 'Qualify Lead', {
        model: 'gemini-2.0-flash',
        systemInstructions: 'You are a sales assistant that qualifies inbound leads.',
        userPrompt:
          'Qualify this lead: {{trigger.body.name}} from {{trigger.body.company}} says "{{trigger.body.message}}". Reply with qualified or unqualified and a reason.',
        temperature: 0.3,
      }),
      node('condition_1', 'condition', 'condition', 680, 140, 'Is Qualified?', {
        field: '{{ai_node.output}}',
        operator: 'contains',
        value: 'qualified',
      }),
      node('email_1', 'email', 'email', 1020, 20, 'Send Reply Email', {
        to: '{{trigger.body.email}}',
        subject: 'Thanks for reaching out, {{trigger.body.name}}',
        body: '{{ai_node.output}}',
      }),
      node('alert_1', 'alert', 'alert', 1020, 280, 'Notify Sales on Slack', {
        channel: 'slack',
        recipient: '#sales-review',
        message: 'Lead needs manual review: {{trigger.body.email}}',
      }),
    ],
    edges: [
      edge('webhook_1', 'gemini_1'),
      edge('gemini_1', 'condition_1'),
      edge('condition_1', 'email_1', 'true'),
      edge('condition_1', 'alert_1', 'false'),
    ],
  },
  {
    id: 'tpl_webhook_whatsapp',
    name: 'Webhook to WhatsApp Alert',
    description: 'Forwards every incoming webhook event to a WhatsApp number.',
    isActive: false,
    nodes: [
      node('webhook_1', 'webhook', 'trigger', 60, 120, 'Webhook Listener', {
        samplePayload: '{\n  "name": "Bilal Ahmed",\n  "message": "New order #1042 received"\n}',
      }),
      node('alert_1', 'alert', 'alert', 440, 120, 'WhatsApp Alert', {
        channel: 'whatsapp',
        recipient: '+923001234567',
        message: 'New event from {{trigger.body.name}}: {{trigger.body.message}}',
      }),
    ],
    edges: [edge('webhook_1', 'alert_1')],
  },
]
