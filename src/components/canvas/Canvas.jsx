import { useCallback, useMemo } from 'react'
import {
  Background,
  BackgroundVariant,
  Controls,
  MarkerType,
  MiniMap,
  ReactFlow,
  useReactFlow,
} from '@xyflow/react'
import { CATEGORY_STYLES, DRAG_MIME, NODE_DEFS } from '../../constants/nodeCatalog'
import WorkflowNode from './WorkflowNode'

const nodeTypes = { workflow: WorkflowNode }

const EDGE_COLORS = { active: '#38bdf8', done: '#34d399', idle: '#64748b' }

export default function Canvas({ editor, edgeStates }) {
  const { screenToFlowPosition } = useReactFlow()

  const displayEdges = useMemo(
    () =>
      editor.edges.map((edge) => {
        const state = edgeStates[edge.id] || 'idle'
        const color = EDGE_COLORS[state]
        return {
          ...edge,
          animated: state === 'active',
          style: { stroke: color, strokeWidth: state === 'idle' ? 2 : 2.5 },
          markerEnd: { type: MarkerType.ArrowClosed, color },
        }
      }),
    [editor.edges, edgeStates],
  )

  const onDragOver = useCallback((event) => {
    event.preventDefault()
    event.dataTransfer.dropEffect = 'move'
  }, [])

  const onDrop = useCallback(
    (event) => {
      event.preventDefault()
      const kind = event.dataTransfer.getData(DRAG_MIME)
      if (!NODE_DEFS[kind]) return
      editor.addNode(kind, screenToFlowPosition({ x: event.clientX, y: event.clientY }))
    },
    [editor, screenToFlowPosition],
  )

  return (
    <ReactFlow
      key={editor.meta.id}
      nodes={editor.nodes}
      edges={displayEdges}
      nodeTypes={nodeTypes}
      onNodesChange={editor.onNodesChange}
      onEdgesChange={editor.onEdgesChange}
      onConnect={editor.onConnect}
      onNodeClick={(_, node) => editor.setSelectedId(node.id)}
      onPaneClick={() => editor.setSelectedId(null)}
      onDragOver={onDragOver}
      onDrop={onDrop}
      deleteKeyCode={['Backspace', 'Delete']}
      colorMode="dark"
      minZoom={0.2}
      maxZoom={1.8}
      fitView
      fitViewOptions={{ padding: 0.25 }}
      proOptions={{ hideAttribution: true }}
    >
      <Background variant={BackgroundVariant.Dots} gap={20} size={1.5} color="#334155" />
      <MiniMap
        pannable
        zoomable
        className="!hidden md:!block"
        nodeColor={(node) => CATEGORY_STYLES[NODE_DEFS[node.data.kind].category].mini}
        maskColor="rgba(2, 6, 23, 0.7)"
        style={{ background: '#0f172a' }}
      />
      <Controls showInteractive={false} />
    </ReactFlow>
  )
}