import { createContext, useCallback, useContext, useState } from 'react'

const ToastContext = createContext(() => {})

const TYPE_STYLES = {
  info: 'border-sky-500/40 text-sky-200',
  success: 'border-emerald-500/40 text-emerald-200',
  error: 'border-red-500/50 text-red-200',
}

export function ToastProvider({ children }) {
  const [items, setItems] = useState([])

  const toast = useCallback((message, type = 'info') => {
    const id = Date.now() + Math.random()
    setItems((prev) => [...prev, { id, message, type }])
    setTimeout(() => setItems((prev) => prev.filter((t) => t.id !== id)), 3200)
  }, [])

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div className="pointer-events-none fixed right-4 top-16 z-50 flex w-80 flex-col gap-2">
        {items.map((t) => (
          <div
            key={t.id}
            role="status"
            className={`rounded-lg border bg-slate-900 px-4 py-3 text-sm shadow-xl ${TYPE_STYLES[t.type]}`}
          >
            {t.message}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}

export const useToast = () => useContext(ToastContext)
