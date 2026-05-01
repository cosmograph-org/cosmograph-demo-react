import type { Cosmograph as CosmographInstance } from '@cosmograph/cosmograph'
import { useState } from 'react'

import { ControlButtons } from './ControlButtons'
import { GraphCanvas } from './GraphCanvas'
import type { HealthOntologyGraphProps } from './types'

export function HealthOntologyGraph({
  points,
  links,
  hasSelection,
  onSelect,
  onStats,
}: HealthOntologyGraphProps) {
  const [isRunning, setIsRunning] = useState(true)
  const [cosmograph, setCosmograph] = useState<CosmographInstance | null>(null)

  return (
    <>
      <GraphCanvas
        points={points}
        links={links}
        hasSelection={hasSelection}
        onCosmographChange={setCosmograph}
        onSelect={onSelect}
        onStats={onStats}
        onSimulationRunningChange={setIsRunning}
      />
      <ControlButtons cosmograph={cosmograph} isRunning={isRunning} />
    </>
  )
}
