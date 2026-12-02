import { TEMPLATES } from '../data/templates'
import { assertWorkflowShape, createId } from '../utils/graph'
import { runWorkflow } from './executionEngine'
import { generateWorkflow } from './workflowGenerator'

const STORE_KEY = 'flowforge.workflows'
const ACTIVE_KEY = 'flowforge.activeWorkflowId'

const readAll = () => {
  try {
    return JSON.parse(localStorage.getItem(STORE_KEY)) || []
  } catch {
    return []
  }
}

const writeAll = (list) => localStorage.setItem(STORE_KEY, JSON.stringify(list))

export const workflowService = {
  async list() {
    return readAll().sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || ''))
  },

  async get(id) {
    return readAll().find((wf) => wf.id === id) || null
  },

  async save(workflow) {
    const list = readAll()
    const saved = { ...workflow, updatedAt: new Date().toISOString() }
    const index = list.findIndex((wf) => wf.id === saved.id)
    if (index >= 0) list[index] = saved
    else list.push(saved)
    writeAll(list)
    return saved
  },

  async remove(id) {
    writeAll(readAll().filter((wf) => wf.id !== id))
  },

  async create(name = 'Untitled Workflow') {
    return this.save({ id: createId('wf'), name, isActive: false, version: 1, nodes: [], edges: [] })
  },

  listTemplates() {
    return TEMPLATES.map(({ id, name, description }) => ({ id, name, description }))
  },

  async createFromTemplate(templateId) {
    const template = TEMPLATES.find((t) => t.id === templateId)
    if (!template) throw new Error('Template not found')
    const { description, ...rest } = structuredClone(template)
    return this.save({ ...rest, id: createId('wf'), version: 1 })
  },

  async execute (workflow, handlers) {
    return runWorkflow(workflow, handlers)
  },
  async generate(prompt) {
  return generateWorkflow(prompt)
},

  parseImport(text) {
    let parsed
    try {
      parsed = JSON.parse(text)
    } catch {
      throw new Error('File is not valid JSON')
    }
    assertWorkflowShape(parsed)
    return { ...parsed, id: createId('wf'), version: parsed.version || 1 }
  },

  getActiveId: () => localStorage.getItem(ACTIVE_KEY),
  setActiveId: (id) => localStorage.setItem(ACTIVE_KEY, id),
}
