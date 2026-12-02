import { memo, useContext } from 'react'
import { Handle, Position } from '@xyflow/react'
import { CATEGORY_STYLES, NODE_DEFS } from '../../constants/nodeCatalog'
import { RunContext } from '../../context/RunContext'
import Icon from '../ui/Icon'

const RING = {
  running: 'ring-2 ring-sky-400/80 animate-pulse',
  success: 'ring-2 ring-emerald-400/80',
  error: 'ring-2 ring-red-500/80',
}

function StatusBadge({ status }) {
  if (status === 'running') {
    return (
      <span className="flex items-center gap-1.5 rounded-full bg-sky-500/15 px-2 py-0.5 text-[11px] text-sky-300">
        <span className="h-3 w-3 animate-spin rounded-full border-2 border-sky-400 border-t-transparent" />
        Running
      </span>
    )
  }
  if (status === 'success') {
    return (
      <span className="flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[11px] text-emerald-300">
        <Icon name="check" size={12} /> Success
      </span>
    )
  }
  if (status === 'error') {
    return (
      <span className="flex items-center gap-1 rounded-full bg-red-500/15 px-2 py-0.5 text-[11px] text-red-300">
        <Icon name="x" size={12} /> Error
      </span>
    )
  }
  return null
}

const handleClass = '!h-3 !w-3 !border-2 !border-slate-900 !bg-slate-300'

function WorkflowNode({ id, data, selected }) {
  const statuses = useContext(RunContext)
  const status = statuses[id]
  const def = NODE_DEFS[data.kind]
  const style = CATEGORY_STYLES[def.category]
  const isTrigger = def.category === 'triggers'
  const isCondition = data.kind === 'condition'

  return (
    <div
      className={`relative w-60 rounded-xl border bg-slate-900 shadow-lg ${style.border} ${
        selected ? 'outline outline-2 outline-offset-2 outline-sky-400' : ''
      } ${status ? RING[status] : ''}`}
    >
      <Handle
        type="target"
        position={Position.Left}
        className={isTrigger ? `${handleClass} !bg-slate-700` : handleClass}
      />
      <div className="flex items-center gap-2.5 px-3 pt-3">
        <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${style.iconBg} ${style.accent}`}>
          <Icon name={def.icon} />
        </span>
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-slate-100">{data.label}</p>
          <p className={`truncate font-mono text-[11px] ${style.accent}`}>{data.alias}</p>
        </div>
      </div>
      <div className="flex min-h-[32px] items-center px-3 pb-3 pt-2">
        {status ? <StatusBadge status={status} /> : <p className="truncate text-xs text-slate-500">{def.description}</p>}
      </div>

      {isCondition ? (
        <>
          <Handle id="true" type="source" position={Position.Right} style={{ top: '38%' }} className={`${handleClass} !bg-emerald-400`} />
          <Handle id="false" type="source" position={Position.Right} style={{ top: '75%' }} className={`${handleClass} !bg-red-400`} />
          <span className="absolute right-4 -translate-y-1/2 text-[10px] text-emerald-300" style={{ top: '38%' }}>True</span>
          <span className="absolute right-4 -translate-y-1/2 text-[10px] text-red-300" style={{ top: '75%' }}>False</span>
        </>
      ) : (
        <Handle type="source" position={Position.Right} className={handleClass} />
      )}
    </div>
  )
}

export default memo(WorkflowNode)