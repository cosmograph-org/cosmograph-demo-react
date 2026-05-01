import type { Cosmograph as CosmographInstance } from '@cosmograph/cosmograph'
import { useEffect, useRef, useState } from 'react'

import type { GraphLink, GraphPoint } from '../types'
import { GraphController } from './Graph'
import { GraphPlaceholder } from './GraphPlaceholder'
import type { GraphStatus } from './types'

import styles from './GraphCanvas.module.css'

export interface GraphCanvasProps {
  points: readonly GraphPoint[]
  links: readonly GraphLink[]
  hasSelection: boolean
  onCosmographChange: (cosmograph: CosmographInstance | null) => void
  onSelect: (point: GraphPoint | null) => void
  onStats: (stats: { points: number; links: number }) => void
  onSimulationRunningChange: (isRunning: boolean) => void
}

export function GraphCanvas({
  points,
  links,
  hasSelection,
  onCosmographChange,
  onSelect,
  onStats,
  onSimulationRunningChange,
}: GraphCanvasProps) {
  const [status, setStatus] = useState<GraphStatus>({ kind: 'loading' })
  const containerRef = useRef<HTMLDivElement | null>(null)
  const controllerRef = useRef<GraphController | null>(null)

  useEffect(() => {
    const controller = new GraphController({
      onCosmographChange,
      onSelect,
      onSimulationRunningChange,
      onStats,
      onStatusChange: setStatus,
    })
    controllerRef.current = controller

    return () => {
      controller.destroy()
      controllerRef.current = null
    }
  }, [onCosmographChange, onSelect, onSimulationRunningChange, onStats])

  useEffect(() => {
    const controller = controllerRef.current
    if (!controller) return

    controller.setGraphData(points, links)
  }, [points, links])

  useEffect(() => {
    const controller = controllerRef.current
    if (!controller) return

    controller.setHasSelection(hasSelection)
  }, [hasSelection])

  useEffect(() => {
    const controller = controllerRef.current
    if (!controller) return

    if (status.kind === 'ready') {
      controller.setContainer(containerRef.current)
      return
    }

    controller.setContainer(null)
  }, [status.kind])

  if (status.kind !== 'ready') {
    return <GraphPlaceholder status={status} />
  }

  return <div ref={containerRef} className={styles.canvas} />
}
