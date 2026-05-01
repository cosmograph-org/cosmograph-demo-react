import type { CosmographConfig } from '@cosmograph/cosmograph'

export const BASE_CONFIG: CosmographConfig = {
  pointSizeRange: [3, 11],
  linkDefaultColor: '#2d3f5c',
  linkArrows: true,
  pointSamplingDistance: 130,
  showLabels: true,
  showDynamicLabels: true,
  selectClusterOnLabelClick: true,
  selectPointOnClick: true,
  selectPointOnLabelClick: true,
  usePointColorStrategyForClusterLabels: true,
  fitViewOnInit: true,
  simulationGravity: 0.4,
  simulationLinkSpring: 0.35,
  simulationRepulsion: 1.8,
  simulationDecay: 500,
}

export const POINT_INCLUDE_COLUMNS = [
  'name',
  'type',
  'code',
  'code_system',
  'domain',
  'evidence_score',
  'usage_weight',
]

export const LINK_INCLUDE_COLUMNS = ['type']
