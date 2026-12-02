import { useEffect, useRef, useState } from 'react'
import { useReactFlow } from '@xyflow/react'
import Canvas from './components/canvas/Canvas'
import ConsoleDrawer from './components/console/ConsoleDrawer'
import Inspector from './components/inspector/Inspector'
import BuildDialog from './components/layout/BuildDialog'
import NodePalette from './components/layout/NodePalette'
import SplashScreen from './components/layout/SplashScreen'
import Toolbar from './components/layout/Toolbar'
import { RunContext } from './context/RunContext'
import { useToast } from './context/ToastContext'
import { useExecution } from './hooks/useExecution'
import { useWorkflowEditor } from './hooks/useWorkflowEditor'
import { downloadJson } from './utils/download'

export default function App() {
  const toast = useToast()
  const editor = useWorkflowEditor()
  const execution = useExecution()
  const { screenToFlowPosition } = useReactFlow()
  const canvasRef = useRef(null)
  const [consoleOpen, setConsoleOpen] = useState(false)
  const [buildOpen, setBuildOpen] = useState(false)
  const [paletteOpen, setPaletteOpen] = useState(false)
  const { reset } = execution

  useEffect(() => {
    reset()
  }, [editor.meta.id, reset])

  const handleRun = async () => {
    setConsoleOpen(true)
    const result = await execution.run(editor.serialize())
    if (result.error) toast(result.error, 'error')
    else if (result.status === 'success') toast('Test run completed', 'success')
    else toast('Test run finished with errors. Check the logs.', 'error')
  }

  const handleExport = () => {
    downloadJson(editor.meta.name || 'workflow', editor.serialize())
    toast('Workflow exported', 'success')
  }

  const addAtCenter = (kind) => {
    const rect = canvasRef.current.getBoundingClientRect()
    const offset = (editor.nodes.length % 6) * 24
    editor.addNode(
      kind,
      screenToFlowPosition({
        x: rect.left + rect.width / 2 - 120 + offset,
        y: rect.top + rect.height / 2 - 40 + offset,
      }),
    )
    setPaletteOpen(false)
  }

  return (
    <RunContext.Provider value={execution.statuses}>
      <SplashScreen />
      {editor.ready ? (
        <div className="flex h-full flex-col">
          <Toolbar
            editor={editor}
            running={execution.running}
            onRun={handleRun}
            onExport={handleExport}
            onBuild={() => setBuildOpen(true)}
            onOpenPalette={() => setPaletteOpen(true)}
          />
          <div className="flex min-h-0 flex-1">
            <NodePalette open={paletteOpen} onClose={() => setPaletteOpen(false)} onAdd={addAtCenter} />
            <div className="flex min-w-0 flex-1 flex-col">
              <div ref={canvasRef} className="min-h-0 flex-1">
                <Canvas editor={editor} edgeStates={execution.edgeStates} />
              </div>
              <ConsoleDrawer
                logs={execution.logs}
                runInfo={execution.runInfo}
                running={execution.running}
                open={consoleOpen}
                onToggle={() => setConsoleOpen((v) => !v)}
                onClear={execution.reset}
              />
            </div>
            <Inspector editor={editor} />
          </div>
        </div>
      ) : (
        <div className="h-full bg-slate-950" />
      )}
      <BuildDialog open={buildOpen} onClose={() => setBuildOpen(false)} onBuild={editor.buildFromPrompt} />
    </RunContext.Provider>
  )
}