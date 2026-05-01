import { CosmographProvider } from '@cosmograph/react'
import { useState } from 'react'

import { ControlButtons } from './ControlButtons'
import { Graph } from './Graph'
import type { HealthOntologyGraphProps } from './types'

export function HealthOntologyGraph({
  points,
  links,
  hasSelection,
  onSelect,
  onStats,
}: HealthOntologyGraphProps) {
  const [isRunning, setIsRunning] = useState(true)

  return (
    <CosmographProvider>
      <Graph
        points={points}
        links={links}
        hasSelection={hasSelection}
        onSelect={onSelect}
        onStats={onStats}
        onSimulationRunningChange={setIsRunning}
      />
      <ControlButtons isRunning={isRunning} />
    </CosmographProvider>
  )
}
