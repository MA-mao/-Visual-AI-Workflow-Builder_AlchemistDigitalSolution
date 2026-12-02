import { useState } from 'react'
import { workflowService } from '../../services/workflowService'
import Icon from '../ui/Icon'

export default function WorkflowMenu({ saved, currentId, onOpen, onTemplate, onNew }) {
  const [open, setOpen] = useState(false)
  const templates = workflowService.listTemplates()

  const choose = (action) => () => {
    setOpen(false)
    action()
  }

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        aria-label="Workflows"
        title="Workflows"
        className="flex items-center gap-1.5 rounded-md border border-slate-700 bg-slate-800 px-3 py-1.5 text-sm text-slate-200 hover:bg-slate-700"
      >
        <Icon name="folder" size={16} />
        <span className="hidden 2xl:inline">Workflows</span>
        <Icon name="chevron" size={14} />
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-30" onClick={() => setOpen(false)} />
          <div className="fixed inset-x-2 top-16 z-40 max-h-[80dvh] overflow-y-auto rounded-lg border border-slate-700 bg-slate-900 p-2 shadow-2xl sm:absolute sm:inset-x-auto sm:left-0 sm:top-10 sm:w-80">
            <button
              onClick={choose(onNew)}
              className="mb-2 w-full rounded-md bg-sky-500/10 px-3 py-2 text-left text-sm text-sky-300 hover:bg-sky-500/20"
            >
              + New blank workflow
            </button>
            <p className="px-3 pb-1 pt-2 text-xs text-slate-500">Starter templates</p>
            {templates.map((t) => (
              <button
                key={t.id}
                onClick={choose(() => onTemplate(t.id))}
                className="block w-full rounded-md px-3 py-2 text-left hover:bg-slate-800"
              >
                <span className="block text-sm text-slate-100">{t.name}</span>
                <span className="block text-xs text-slate-500">{t.description}</span>
              </button>
            ))}
            <p className="px-3 pb-1 pt-3 text-xs text-slate-500">Saved workflows</p>
            <div className="max-h-48 overflow-auto">
              {saved.length === 0 && <p className="px-3 py-2 text-xs text-slate-600">Nothing saved yet.</p>}
              {saved.map((wf) => (
                <button
                  key={wf.id}
                  onClick={choose(() => onOpen(wf.id))}
                  className={`block w-full truncate rounded-md px-3 py-2 text-left text-sm hover:bg-slate-800 ${
                    wf.id === currentId ? 'text-sky-300' : 'text-slate-200'
                  }`}
                >
                  {wf.name}
                </button>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  )
}