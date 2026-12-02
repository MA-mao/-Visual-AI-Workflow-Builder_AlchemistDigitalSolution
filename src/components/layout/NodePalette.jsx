import { CATEGORIES, CATEGORY_STYLES, DRAG_MIME, NODE_DEFS } from '../../constants/nodeCatalog'
import Icon from '../ui/Icon'

const onDragStart = (event, kind) => {
  event.dataTransfer.setData(DRAG_MIME, kind)
  event.dataTransfer.effectAllowed = 'move'
}

export default function NodePalette({ open, onClose, onAdd }) {
  return (
    <>
      {open && <div className="fixed inset-0 z-30 bg-slate-950/60 lg:hidden" onClick={onClose} />}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-72 overflow-y-auto border-r border-slate-800 bg-slate-900 p-4 transition-transform duration-200 lg:static lg:z-auto lg:w-56 lg:shrink-0 lg:translate-x-0 xl:w-64 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-sm font-semibold text-slate-100">Node palette</h2>
            <p className="mb-4 mt-1 text-xs text-slate-500">Drag a block onto the canvas, or tap it to add.</p>
          </div>
          <button onClick={onClose} aria-label="Close palette" className="rounded-md p-1 text-slate-400 hover:text-slate-200 lg:hidden">
            <Icon name="x" />
          </button>
        </div>

        {CATEGORIES.map((category) => (
          <section key={category.id} className="mb-5">
            <h3 className="mb-2 text-xs font-medium text-slate-400">{category.label}</h3>
            <ul className="space-y-2">
              {Object.entries(NODE_DEFS)
                .filter(([, def]) => def.category === category.id)
                .map(([kind, def]) => (
                  <li
                    key={kind}
                    draggable
                    tabIndex={0}
                    onDragStart={(event) => onDragStart(event, kind)}
                    onClick={() => onAdd(kind)}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter') onAdd(kind)
                    }}
                    className={`flex cursor-grab items-center gap-3 rounded-lg border bg-slate-950 px-3 py-2.5 transition hover:bg-slate-800 active:cursor-grabbing ${CATEGORY_STYLES[category.id].border}`}
                  >
                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-md ${CATEGORY_STYLES[category.id].iconBg} ${CATEGORY_STYLES[category.id].accent}`}
                    >
                      <Icon name={def.icon} />
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate text-sm text-slate-100">{def.label}</span>
                      <span className="block truncate text-[11px] text-slate-500">{def.description}</span>
                    </span>
                  </li>
                ))}
            </ul>
          </section>
        ))}
      </aside>
    </>
  )
}