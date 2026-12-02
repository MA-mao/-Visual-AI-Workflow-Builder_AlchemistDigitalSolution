import { useCallback, useState } from 'react'
import { workflowService } from '../services/workflowService'

export function useExecution() {
  const [statuses, setStatuses] = useState({})
  const [edgeStates, setEdgeStates] = useState({})
  const [logs, setLogs] = useState([])
  const [runInfo, setRunInfo] = useState(null)
  const [running, setRunning] = useState(false)

  const reset = useCallback(() => {
    setStatuses({})
    setEdgeStates({})
    setLogs([])
    setRunInfo(null)
  }, [])

  const run = useCallback(
    async (workflow) => {
      reset()
      setRunning(true)
      const result = await workflowService.execute(workflow, {
        onNodeStatus: (id, status) => setStatuses((prev) => ({ ...prev, [id]: status })),
        onEdgeState: (id, state) => setEdgeStates((prev) => ({ ...prev, [id]: state })),
        onLog: (entry) => setLogs((prev) => [...prev, entry]),
      })
      setRunInfo(result)
      setRunning(false)
      return result
    },
    [reset],
  )

  return { statuses, edgeStates, logs, runInfo, running, run, reset }
}
