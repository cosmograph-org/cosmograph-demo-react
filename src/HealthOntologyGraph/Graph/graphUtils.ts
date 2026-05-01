import {
  prepareCosmographData,
  type CosmographConfig,
  type CosmographDataPrepConfig,
  type CosmographInputData,
} from '@cosmograph/cosmograph'

import type { GraphLink, GraphPoint } from '../../types'
import { rowCount } from '../rowCount'
import type { GraphStatus } from '../types'
import { CATEGORICAL_PALETTE, LINK_DIM_COLOR, linkColorFor } from '../palette'

export interface PreparedData {
  points: CosmographInputData
  links: CosmographInputData
  config: Partial<CosmographConfig>
}

export interface PreparedGraphDataResult {
  prepared: PreparedData | null
  status: GraphStatus
}

const BASE_CONFIG: CosmographConfig = {
  pointSizeRange: [3, 11],
  linkDefaultColor: '#2d3f5c',
  linkArrows: true,
  linkArrowsSizeScale: 3,
  pointSamplingDistance: 130,
  showLabels: true,
  showDynamicLabels: true,
  selectClusterOnLabelClick: true,
  selectPointOnClick: true,
  selectPointOnLabelClick: true,
  usePointColorStrategyForClusterLabels: true,
  fitViewOnInit: true,
  simulationGravity: 0.4,
  simulationLinkDistance: 2,
  simulationLinkSpring: 0.5,
  simulationRepulsion: 1.8,
  enableDrag: true,
  simulationDecay: 1000,
}

const POINT_INCLUDE_COLUMNS = [
  'name',
  'type',
  'code',
  'code_system',
  'domain',
  'evidence_score',
  'usage_weight',
]

const LINK_INCLUDE_COLUMNS = ['type']

const DATA_CONFIG: CosmographDataPrepConfig = {
  points: {
    pointIdBy: 'id',
    pointLabelBy: 'name',
    pointSizeBy: 'usage_weight',
    pointIncludeColumns: POINT_INCLUDE_COLUMNS,
  },
  links: {
    linkSourceBy: 'source',
    linkTargetsBy: ['target'],
    linkIncludeColumns: LINK_INCLUDE_COLUMNS,
    createMissingPoints: true,
  },
}

const EMPTY_RESULT: PreparedGraphDataResult = {
  prepared: null,
  status: { kind: 'empty', reason: 'No points to render' },
}

export async function prepareGraphData(
  points: readonly GraphPoint[],
  links: readonly GraphLink[],
): Promise<PreparedGraphDataResult> {
  if (points.length === 0) return EMPTY_RESULT

  const prep = await prepareCosmographData(
    DATA_CONFIG,
    points as unknown as Record<string, unknown>[],
    links as unknown as Record<string, unknown>[],
  )

  const preparedPoints = prep?.points
  const preparedLinks = prep?.links
  const pointCount = rowCount(preparedPoints)

  if (!preparedPoints || pointCount === 0) {
    return {
      prepared: null,
      status: { kind: 'empty', reason: 'Prepared points were empty' },
    }
  }

  return {
    prepared: {
      points: preparedPoints,
      links: preparedLinks ?? ([] as unknown as CosmographInputData),
      config: (prep?.cosmographConfig ?? {}) as Partial<CosmographConfig>,
    },
    status: {
      kind: 'ready',
      stats: { points: pointCount, links: rowCount(preparedLinks) },
    },
  }
}

interface BuildGraphConfigOptions {
  prepared: PreparedData
  hasSelection: boolean
}

export function buildGraphConfig({
  prepared,
  hasSelection,
}: BuildGraphConfigOptions): CosmographConfig {
  return {
    ...BASE_CONFIG,
    ...prepared.config,
    points: prepared.points,
    links: prepared.links,
    pointColorBy: 'type',
    pointColorStrategy: 'categorical',
    pointColorPalette: CATEGORICAL_PALETTE,
    linkColorBy: 'type',
    linkColorStrategy: 'direct',
    linkOpacity: hasSelection ? 1 : 0.75,
    linkWidthScale: hasSelection ? 1.25 : 1,
    linkColorByFn: (type: string) => linkColorFor(type) ?? LINK_DIM_COLOR,
  }
}
