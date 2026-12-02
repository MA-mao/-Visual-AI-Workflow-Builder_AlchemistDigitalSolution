import { NODE_DEFS } from '../../constants/nodeCatalog'
import { getUpstreamVariables } from '../../utils/variables'
import Icon from '../ui/Icon'
import { inputClass } from './fields'
import NodeForm from './NodeForms'

export default function Inspector({ editor }) {
  const node = editor.selectedNode

  if (!node) {
    return (
      <aside className="hidden w-72 shrink-0 items-center justify-center border-l border-slate-800 bg-slate-900 p-6 text-center lg:flex xl:w-80">
        <p className="text-sm text-slate-500">Select a node on the canvas to configure it.</p>
      </aside>
    )
  }

  const def = NODE_DEFS[node.data.kind]
  const variables = getUpstreamVariables(node.id, editor.nodes, editor.edges)

  return (
    <aside className="fixed inset-x-0 bottom-0 z-40 flex max-h-[70dvh] flex-col rounded-t-2xl border-t border-slate-700 bg-slate-900 shadow-2xl lg:static lg:z-auto lg:max-h-none lg:w-72 lg:shrink-0 lg:rounded-none lg:border-l lg:border-t-0 lg:shadow-none xl:w-80">
      <div className="mx-auto mt-2 h-1 w-10 rounded-full bg-slate-700 lg:hidden" />
      <div className="border-b border-slate-800 p-4">
        <div className="flex items-center justify-between gap-3">
          <p className="flex items-center gap-1.5 text-xs text-slate-500">
            <Icon name={def.icon} size={14} /> {def.label}
          </p>
          <div className="flex items-center gap-3">
            <button onClick={() => editor.removeNode(node.id)} className="text-xs text-red-400 hover:text-red-300">
              Delete node
            </button>
            <button
              onClick={() => editor.setSelectedId(null)}
              aria-label="Close inspector"
              className="rounded-md p-1 text-slate-400 hover:text-slate-200 lg:hidden"
            >
              <Icon name="x" size={16} />
            </button>
          </div>
        </div>
        <input
          value={node.data.label}
          onChange={(event) => editor.updateLabel(node.id, event.target.value)}
          aria-label="Node name"
          className={`${inputClass} mt-2 font-medium`}
        />
        <p className="mt-2 text-[11px] text-slate-500">
          Reference outputs as <code className="font-mono text-sky-300">{`{{${node.data.alias}.${def.outputs[0]}}}`}</code>
        </p>
      </div>
      <div className="flex-1 overflow-y-auto p-4">
        <NodeForm
          key={node.id}
          node={node}
          variables={variables}
          onChange={(patch) => editor.updateConfig(node.id, patch)}
        />
      </div>
    </aside>
  )
}