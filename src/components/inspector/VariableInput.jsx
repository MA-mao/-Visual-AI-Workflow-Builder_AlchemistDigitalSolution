import { useRef, useState } from 'react'
import { inputClass } from './fields'

export default function VariableInput({ value, onChange, variables, multiline = false, rows = 4, mono = false, placeholder }) {
  const ref = useRef(null)
  const [open, setOpen] = useState(false)
  const Tag = multiline ? 'textarea' : 'input'

  const insert = (token) => {
    const element = ref.current
    const current = value || ''
    const start = element?.selectionStart ?? current.length
    const end = element?.selectionEnd ?? current.length
    onChange(current.slice(0, start) + token + current.slice(end))
    setOpen(false)
    requestAnimationFrame(() => {
      element?.focus()
      const caret = start + token.length
      element?.setSelectionRange(caret, caret)
    })
  }

  return (
    <div className="relative">
      <Tag
        ref={ref}
        value={value}
        rows={multiline ? rows : undefined}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
        className={`${inputClass} pr-10 ${mono ? 'font-mono text-xs' : ''} ${multiline ? 'resize-y' : ''}`}
      />
      <button
        type="button"
        title="Insert variable"
        onClick={() => setOpen((v) => !v)}
        className="absolute right-1.5 top-1.5 rounded bg-sky-500/15 px-1.5 font-mono text-[11px] text-sky-300 hover:bg-sky-500/25"
      >
        {'{ }'}
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-9 z-20 max-h-60 w-64 overflow-auto rounded-lg border border-slate-700 bg-slate-900 p-2 shadow-xl">
            {variables.length === 0 && (
              <p className="p-1 text-xs text-slate-500">Connect an upstream node to use its outputs here.</p>
            )}
            {variables.map((group) => (
              <div key={group.alias} className="mb-2">
                <p className="mb-1 text-[11px] text-slate-500">{group.label}</p>
                <div className="flex flex-wrap gap-1">
                  {group.paths.map((path) => (
                    <button
                      type="button"
                      key={path}
                      onMouseDown={(event) => event.preventDefault()}
                      onClick={() => insert(path)}
                      className="rounded-full bg-sky-500/10 px-2 py-0.5 font-mono text-[11px] text-sky-300 hover:bg-sky-500/25"
                    >
                      {path}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
