import type { Cosmograph as CosmographInstance } from '@cosmograph/cosmograph'
import { Cosmograph } from '@cosmograph/react'
import { useCallback, useEffect, useMemo, useRef } from 'react'

import type { GraphLink, GraphPoint } from '../../types'
import { buildCosmographConfig } from '../buildCosmographConfig'
import { GraphPlaceholder } from '../GraphPlaceholder'

import styles from './Graph.module.css'
import { usePreparedGraphData } from './usePreparedGraphData'

export interface GraphProps {
  points: readonly GraphPoint[]
  links: readonly GraphLink[]
  hasSelection: boolean
  onSelect: (point: GraphPoint | null) => void
  onStats: (stats: { points: number; links: number }) => void
  onSimulationRunningChange: (isRunning: boolean) => void
}

export function Graph({
  points,
  links,
  hasSelection,
  onSelect,
  onStats,
  onSimulationRunningChange,
}: GraphProps) {
  const { prepared, status } = usePreparedGraphData(points, links)

  const cosmographRef = useRef<CosmographInstance | null>(null)
  const pointById = useMemo(() => new Map(points.map((p) => [p.id, p])), [points])

  useEffect(() => {
    onSelect(null)
  }, [points, onSelect])

  useEffect(() => {
    if (status.kind === 'ready') onStats(status.stats)
    else if (status.kind === 'empty') onStats({ points: 0, links: 0 })
  }, [status, onStats])

  const handlePointClick = useCallback(
    (index: number) => {
      const cosmograph = cosmographRef.current
      if (!cosmograph) return
      void cosmograph.getPointIdsByIndices([index]).then((ids) => {
        const id = ids?.[0]
        onSelect(id ? (pointById.get(id) ?? null) : null)
      })
    },
    [pointById, onSelect],
  )

  const handleBackgroundClick = useCallback(() => onSelect(null), [onSelect])

  const handleSimStart = useCallback(
    () => onSimulationRunningChange(true),
    [onSimulationRunningChange],
  )
  const handleSimEnd = useCallback(
    () => onSimulationRunningChange(false),
    [onSimulationRunningChange],
  )

  const config = useMemo(
    () => (prepared ? buildCosmographConfig({ prepared, hasSelection }) : null),
    [prepared, hasSelection],
  )

  if (status.kind !== 'ready') {
    return <GraphPlaceholder status={status} />
  }
  if (!config) return null

  return (
    <Cosmograph
      {...config}
      className={styles.canvas}
      onPointClick={handlePointClick}
      onBackgroundClick={handleBackgroundClick}
      onSimulationStart={handleSimStart}
      onSimulationUnpause={handleSimStart}
      onSimulationPause={handleSimEnd}
      onSimulationEnd={handleSimEnd}
      onMount={(c) => {
        cosmographRef.current = c
      }}
    />
  )
}
