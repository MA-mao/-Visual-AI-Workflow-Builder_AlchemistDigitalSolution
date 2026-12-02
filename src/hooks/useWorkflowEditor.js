import { useCallback, useEffect, useState } from 'react'
import { useEdgesState, useNodesState } from '@xyflow/react'
import { useToast } from '../context/ToastContext'
import { TEMPLATES } from '../data/templates'
import { workflowService } from '../services/workflowService'
import { validateConnection } from '../utils/connection'
import { createFlowNode, deserializeWorkflow, serializeWorkflow, toFlowEdge } from '../utils/graph'

export function useWorkflowEditor() {
  const toast = useToast()
  const [meta, setMeta] = useState({ id: null, name: 'Untitled Workflow', isActive: false })
  const [nodes, setNodes, onNodesChange] = useNodesState([])
  const [edges, setEdges, onEdgesChange] = useEdgesState([])
  const [selectedId, setSelectedId] = useState(null)
  const [saved, setSaved] = useState([])
  const [ready, setReady] = useState(false)

  const refreshSaved = useCallback(async () => setSaved(await workflowService.list()), [])

  const load = useCallback(
    (workflow) => {
      const graph = deserializeWorkflow(workflow)
      setMeta({ id: graph.id, name: graph.name, isActive: graph.isActive })
      setNodes(graph.nodes)
      setEdges(graph.edges)
      setSelectedId(null)
      workflowService.setActiveId(graph.id)
    },
    [setNodes, setEdges],
  )

  useEffect(() => {
    const boot = async () => {
      const list = await workflowService.list()
      let workflow = await workflowService.get(workflowService.getActiveId())
      if (!workflow) workflow = list[0] || (await workflowService.createFromTemplate(TEMPLATES[0].id))
      load(workflow)
      await refreshSaved()
      setReady(true)
    }
    boot()
  }, [load, refreshSaved])

  const serialize = useCallback(() => serializeWorkflow({ ...meta, nodes, edges }), [meta, nodes, edges])

  const save = useCallback(async () => {
    await workflowService.save(serialize())
    await refreshSaved()
    toast('Workflow saved', 'success')
  }, [serialize, refreshSaved, toast])

  const createBlank = useCallback(async () => {
    load(await workflowService.create())
    await refreshSaved()
  }, [load, refreshSaved])

  const openWorkflow = useCallback(
    async (id) => {
      const workflow = await workflowService.get(id)
      if (workflow) load(workflow)
    },
    [load],
  )

  const openTemplate = useCallback(
    async (templateId) => {
      load(await workflowService.createFromTemplate(templateId))
      await refreshSaved()
      toast('Template loaded', 'success')
    },
    [load, refreshSaved, toast],
  )

  const importFromText = useCallback(
    async (text) => {
      try {
        const workflow = await workflowService.save(workflowService.parseImport(text))
        load(workflow)
        await refreshSaved()
        toast('Workflow imported', 'success')
      } catch (error) {
        toast(error.message, 'error')
      }
    },
    [load, refreshSaved, toast],
  )
  const buildFromPrompt = useCallback(
  async (prompt) => {
    const workflow = await workflowService.save(await workflowService.generate(prompt))
    load(workflow)
    await refreshSaved()
    toast('Workflow built. Review each node, then run a test.', 'success')
  },
  [load, refreshSaved, toast],
)

  const addNode = useCallback(
    (kind, position) => {
      const node = createFlowNode(kind, position, nodes)
      setNodes((prev) => [...prev, node])
      setSelectedId(node.id)
    },
    [nodes, setNodes],
  )

  const onConnect = useCallback(
    (connection) => {
      const error = validateConnection(connection, nodes, edges)
      if (error) {
        toast(error, 'error')
        return
      }
      setEdges((prev) => [...prev, toFlowEdge(connection)])
    },
    [nodes, edges, setEdges, toast],
  )

  const updateConfig = useCallback(
    (id, patch) =>
      setNodes((prev) =>
        prev.map((n) =>
          n.id === id ? { ...n, data: { ...n.data, config: { ...n.data.config, ...patch } } } : n,
        ),
      ),
    [setNodes],
  )

  const updateLabel = useCallback(
    (id, label) =>
      setNodes((prev) => prev.map((n) => (n.id === id ? { ...n, data: { ...n.data, label } } : n))),
    [setNodes],
  )

  const removeNode = useCallback(
    (id) => {
      setNodes((prev) => prev.filter((n) => n.id !== id))
      setEdges((prev) => prev.filter((e) => e.source !== id && e.target !== id))
      setSelectedId(null)
    },
    [setNodes, setEdges],
  )

  const selectedNode = nodes.find((n) => n.id === selectedId) || null

  return {
    ready,
    meta,
    setName: (name) => setMeta((m) => ({ ...m, name })),
    toggleActive: () => setMeta((m) => ({ ...m, isActive: !m.isActive })),
    nodes,
    edges,
    onNodesChange,
    onEdgesChange,
    onConnect,
    addNode,
    selectedId,
    setSelectedId,
    selectedNode,
    updateConfig,
    updateLabel,
    removeNode,
    serialize,
    save,
    saved,
    createBlank,
    openWorkflow,
    openTemplate,
    importFromText,
    buildFromPrompt
  }
}
