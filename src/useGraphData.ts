import { useEffect, useState } from 'react'

import type { GraphData } from './types'

interface UseGraphDataResult {
  data: GraphData | null
  error: string | null
}

export function useGraphData(url: string): UseGraphDataResult {
  const [data, setData] = useState<GraphData | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const controller = new AbortController()

    fetch(url, { signal: controller.signal })
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status.toString()}`)
        return r.json() as Promise<GraphData>
      })
      .then((d) => {
        setData(d)
      })
      .catch((e: unknown) => {
        if (controller.signal.aborted) return
        setError(e instanceof Error ? e.message : String(e))
      })

    return () => {
      controller.abort()
    }
  }, [url])

  return { data, error }
}
