import React from 'react'
import ReactDOM from 'react-dom/client'
import { ReactFlowProvider } from '@xyflow/react'
import '@xyflow/react/dist/style.css'
import './index.css'
import App from './App'
import { ToastProvider } from './context/ToastContext'

ReactDOM.createRoot(document.getElementById('root')).render(
  <ToastProvider>
    <ReactFlowProvider>
      <App />
    </ReactFlowProvider>
  </ToastProvider>,
)
