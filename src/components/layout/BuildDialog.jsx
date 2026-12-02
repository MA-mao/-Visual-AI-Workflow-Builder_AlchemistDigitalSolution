import { useState } from 'react'
import Icon from '../ui/Icon'

const EXAMPLES = [
  'When a form is submitted, use AI to qualify the lead. If qualified send an email, otherwise alert sales on Slack',
  'Every morning summarize new data with AI and send it on WhatsApp',
  'When a webhook arrives, post the data to my CRM API',
]

export default function BuildDialog({ open, onClose, onBuild }) {
  const [text, setText] = useState('')

  if (!open) return null

  const submit = () => {
    if (!text.trim()) return
    onBuild(text)
    setText('')
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Build with AI"
        onClick={(event) => event.stopPropagation()}
        className="w-full max-w-lg rounded-xl border border-slate-700 bg-slate-900 p-5 shadow-2xl"
      >
        <div className="flex items-center gap-2 text-slate-100">
          <Icon name="sparkles" className="text-violet-300" />
          <h2 className="text-base font-semibold">Build with AI</h2>
        </div>
        <p className="mb-3 mt-1 text-sm text-slate-500">
          Describe what the workflow should do. It opens as a new workflow, so your current one stays safe.
        </p>
        <textarea
          autoFocus
          rows={4}
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder="When a form is submitted, ..."
          className="w-full resize-none rounded-md border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 placeholder-slate-600 focus:border-sky-500 focus:outline-none"
        />
        <div className="mt-3 space-y-1.5">
          {EXAMPLES.map((example) => (
            <button
              key={example}
              type="button"
              onClick={() => setText(example)}
              className="block w-full rounded-md bg-slate-800/60 px-3 py-1.5 text-left text-xs text-slate-300 hover:bg-slate-800"
            >
              {example}
            </button>
          ))}
        </div>
        <div className="mt-4 flex justify-end gap-2">
          <button onClick={onClose} className="rounded-md px-3 py-1.5 text-sm text-slate-400 hover:text-slate-200">
            Cancel
          </button>
          <button
            onClick={submit}
            disabled={!text.trim()}
            className="rounded-md bg-violet-500 px-4 py-1.5 text-sm font-medium text-white hover:bg-violet-400 disabled:opacity-50"
          >
            Build workflow
          </button>
        </div>
      </div>
    </div>
  )
}