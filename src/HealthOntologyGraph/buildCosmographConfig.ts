import type { CosmographConfig } from '@cosmograph/cosmograph'

import { BASE_CONFIG } from './config'
import { CATEGORICAL_PALETTE, LINK_DIM_COLOR, linkColorFor } from './palette'
import type { PreparedData } from './Graph/usePreparedGraphData'

export interface BuildCosmographConfigOptions {
  prepared: PreparedData
  hasSelection: boolean
}

export function buildCosmographConfig({
  prepared,
  hasSelection,
}: BuildCosmographConfigOptions): CosmographConfig {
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
    linkOpacity: hasSelection ? 1 : 0.65,
    linkWidthScale: hasSelection ? 1 : 0.75,
    linkColorByFn: (type: string) => linkColorFor(type) ?? LINK_DIM_COLOR,
  }
}
