import type { EdgeType } from '../types'

export const CATEGORICAL_PALETTE = [
  '#4a90e2',
  '#f5a623',
  '#7ed321',
  '#50e3c2',
  '#bd10e0',
  '#9b9b9b',
]

export const LINK_FALLBACK_COLOR = '#2d3f5c'
export const LINK_DIM_COLOR: [number, number, number, number] = [45, 63, 92, 40]

export const LINK_COLOR_PALETTE: Record<EdgeType, string> = {
  IS_A: '#4a90e2',
  MAPS_TO: '#9b9b9b',
  TREATS: '#7ed321',
  INDICATES: '#f5a623',
  MEASURES: '#50e3c2',
  CONTRAINDICATED_WITH: '#d0021b',
}

export function linkColorFor(type: string): string {
  return LINK_COLOR_PALETTE[type as EdgeType] ?? LINK_FALLBACK_COLOR
}
