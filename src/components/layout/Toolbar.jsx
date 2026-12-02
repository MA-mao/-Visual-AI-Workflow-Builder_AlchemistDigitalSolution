import { useRef, useState } from 'react'
import Icon from '../ui/Icon'
import WorkflowMenu from './WorkflowMenu'

const neutralButton =
  'flex items-center gap-1.5 rounded-md border border-slate-700 bg-slate-800 px-3 py-1.5 text-sm text-slate-200 hover:bg-slate-700 disabled:opacity-50'
const violetButton =
  'flex items-center gap-1.5 rounded-md border border-violet-500/40 bg-violet-500/10 px-3 py-1.5 text-sm text-violet-200 hover:bg-violet-500/20'

function ActiveSwitch({ active, onToggle }) {
  return (
    <button role="switch" aria-checked={active} onClick={onToggle} className="flex items-center gap-2 text-sm text-slate-300">
      <span className={`relative h-5 w-9 rounded-full transition ${active ? 'bg-emerald-500' : 'bg-slate-700'}`}>
        <span
          className={`absolute top-0.5 h-4 w-4 rounded-full bg-white transition-all ${active ? 'left-[18px]' : 'left-0.5'}`}
        />
      </span>
      {active ? 'Active' : 'Inactive'}
    </button>
  )
}

export default function Toolbar({ editor, running, onRun, onExport, onBuild, onOpenPalette }) {
  const fileRef = useRef(null)
  const [moreOpen, setMoreOpen] = useState(false)
  const { meta } = editor

  const handleFile = async (event) => {
    const file = event.target.files?.[0]
    if (!file) return
    editor.importFromText(await file.text())
    event.target.value = ''
  }

  const secondary = [
    { id: 'build', label: 'Build with AI', icon: 'sparkles', onClick: onBuild, className: violetButton },
    { id: 'import', label: 'Import', icon: 'upload', onClick: () => fileRef.current?.click(), className: neutralButton },
    { id: 'export', label: 'Export', icon: 'download', onClick: onExport, className: neutralButton },
  ]

  const fromMenu = (action) => () => {
    setMoreOpen(false)
    action()
  }

  return (
    <header className="flex h-14 shrink-0 items-center gap-2 border-b border-slate-800 bg-slate-900 px-2 sm:gap-3 sm:px-4">
      <button onClick={onOpenPalette} aria-label="Open node palette" className={`${neutralButton} lg:hidden`}>
        <Icon name="plus" size={16} />
        <span className="hidden sm:inline">Nodes</span>
      </button>

      <div className="hidden items-center gap-2 sm:flex">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-500/20 text-sky-300">
          <Icon name="bolt" />
        </span>
        <span className="hidden text-sm font-semibold text-slate-100 2xl:block">FlowForge Studio</span>
      </div>

      <WorkflowMenu
        saved={editor.saved}
        currentId={meta.id}
        onOpen={editor.openWorkflow}
        onTemplate={editor.openTemplate}
        onNew={editor.createBlank}
      />

      <input
        value={meta.name}
        onChange={(event) => editor.setName(event.target.value)}
        aria-label="Workflow name"
        className="min-w-0 flex-1 rounded-md border border-transparent bg-transparent px-2 py-1 text-sm font-semibold text-slate-100 hover:border-slate-700 focus:border-sky-500 focus:outline-none sm:w-52 sm:flex-none"
      />

      <input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={handleFile} />

      <div className="ml-auto flex shrink-0 items-center gap-2 sm:gap-3">
        <div className="hidden items-center gap-3 xl:flex">
          <ActiveSwitch active={meta.isActive} onToggle={editor.toggleActive} />
          {secondary.map((action) => (
            <button key={action.id} onClick={action.onClick} className={action.className}>
              <Icon name={action.icon} size={15} />
              {action.label}
            </button>
          ))}
        </div>

        <button onClick={editor.save} aria-label="Save workflow" className={`${neutralButton} hidden sm:flex`}>
          <Icon name="save" size={15} />
          <span className="hidden xl:inline">Save workflow</span>
        </button>

        <div className="relative xl:hidden">
          <button onClick={() => setMoreOpen((v) => !v)} aria-label="More actions" className={neutralButton}>
            <Icon name="dots" size={16} />
          </button>
          {moreOpen && (
            <>
              <div className="fixed inset-0 z-30" onClick={() => setMoreOpen(false)} />
              <div className="absolute right-0 top-11 z-40 w-56 rounded-lg border border-slate-700 bg-slate-900 p-1.5 shadow-2xl">
                <div className="px-3 py-2">
                  <ActiveSwitch active={meta.isActive} onToggle={editor.toggleActive} />
                </div>
                {secondary.map((action) => (
                  <button
                    key={action.id}
                    onClick={fromMenu(action.onClick)}
                    className="flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-left text-sm text-slate-200 hover:bg-slate-800"
                  >
                    <Icon name={action.icon} size={15} />
                    {action.label}
                  </button>
                ))}
                <button
                  onClick={fromMenu(editor.save)}
                  className="flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-left text-sm text-slate-200 hover:bg-slate-800 sm:hidden"
                >
                  <Icon name="save" size={15} />
                  Save workflow
                </button>
              </div>
            </>
          )}
        </div>

        <button
          onClick={onRun}
          disabled={running}
          className="flex items-center gap-2 rounded-md bg-sky-500 px-3 py-1.5 text-sm font-medium text-slate-950 hover:bg-sky-400 disabled:opacity-60 sm:px-4"
        >
          {running ? (
            <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-slate-950 border-t-transparent" />
          ) : (
            <Icon name="play" size={14} />
          )}
          <span className="hidden sm:inline">Test run workflow</span>
          <span className="sm:hidden">Run</span>
        </button>
      </div>
    </header>
  )
}