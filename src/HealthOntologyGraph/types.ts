import type { GraphLink, GraphPoint } from '../types'

export interface HealthOntologyGraphProps {
  points: readonly GraphPoint[]
  links: readonly GraphLink[]
  hasSelection: boolean
  onSelect: (point: GraphPoint | null) => void
  onStats: (stats: { points: number; links: number }) => void
}

export type GraphStatus =
  | { kind: 'loading' }
  | { kind: 'empty'; reason: string }
  | { kind: 'error'; message: string }
  | { kind: 'ready'; stats: { points: number; links: number } }
