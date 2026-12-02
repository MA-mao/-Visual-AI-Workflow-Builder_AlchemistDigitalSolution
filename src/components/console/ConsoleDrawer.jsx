import { useState } from 'react'

const STATUS_TEXT = { success: 'text-emerald-400', error: 'text-red-400' }
const toJson = (value) => JSON.stringify(value, null, 2)

function JsonBlock({ title, value }) {
  return (
    <div className="min-w-0 flex-1">
      <p className="mb-1.5 text-xs text-slate-500">{title}</p>
      <pre className="max-h-44 overflow-auto rounded-md bg-slate-950 p-3 font-mono text-xs text-slate-300">
        {value === null || value === undefined ? 'null' : toJson(value)}
      </pre>
    </div>
  )
}

export default function ConsoleDrawer({ logs, runInfo, running, open, onToggle, onClear }) {
  const [selectedId, setSelectedId] = useState(null)
  const selected = logs.find((log) => log.id === selectedId) || logs[logs.length - 1]

  return (
    <section
      className={`shrink-0 border-t border-slate-800 bg-slate-900 transition-[height] ${
        open ? 'h-[45dvh] md:h-72' : 'h-10'
      }`}
    >
      <div className="flex h-10 items-center gap-3 px-3 sm:px-4">
        <button onClick={onToggle} className="flex shrink-0 items-center gap-2 text-sm font-medium text-slate-200">
          <span>{open ? '▾' : '▴'}</span>
          Execution logs
        </button>
        {running && <span className="text-xs text-sky-400">Running…</span>}
        {runInfo && !running && (
          <span className={`min-w-0 truncate text-xs ${runInfo.status === 'success' ? 'text-emerald-400' : 'text-red-400'}`}>
            {runInfo.status === 'success' ? 'Completed' : 'Finished with errors'} in {runInfo.durationMs} ms
            <span className="hidden sm:inline">, {logs.length} nodes executed</span>
          </span>
        )}
        <button onClick={onClear} className="ml-auto shrink-0 text-xs text-slate-400 hover:text-slate-200">
          Clear
        </button>
      </div>

      {open && (
        <div className="flex h-[calc(100%-2.5rem)] flex-col border-t border-slate-800 md:flex-row">
          <ul className="max-h-28 shrink-0 overflow-auto border-b border-slate-800 md:max-h-none md:w-64 md:border-b-0 md:border-r lg:w-72">
            {logs.length === 0 && <li className="p-4 text-xs text-slate-500">Run the workflow to see per-node logs here.</li>}
            {logs.map((log) => (
              <li key={log.id}>
                <button
                  onClick={() => setSelectedId(log.id)}
                  className={`flex w-full items-center justify-between gap-2 px-4 py-2.5 text-left text-sm hover:bg-slate-800 ${
                    selected?.id === log.id ? 'bg-slate-800' : ''
                  }`}
                >
                  <span className="truncate text-slate-200">{log.label}</span>
                  <span className={`shrink-0 text-xs ${STATUS_TEXT[log.status]}`}>
                    {log.status === 'success' ? '✓' : '✕'} {log.durationMs} ms
                  </span>
                </button>
              </li>
            ))}
          </ul>

          <div className="min-h-0 min-w-0 flex-1 overflow-auto p-3 md:p-4">
            {selected && (
              <>
                {selected.error && (
                  <p className="mb-3 rounded-md border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm text-red-300">
                    {selected.error}
                  </p>
                )}
                <div className="flex flex-col gap-4 sm:flex-row">
                  <JsonBlock title="Input JSON" value={selected.input} />
                  <JsonBlock title="Output JSON" value={selected.output} />
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </section>
  )
}