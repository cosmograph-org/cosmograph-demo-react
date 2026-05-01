import { Cosmograph as CosmographCore, type Cosmograph, type CosmographConfig } from '@cosmograph/cosmograph'

import type { GraphLink, GraphPoint } from '../../types'
import type { GraphStatus } from '../types'
import { buildGraphConfig, prepareGraphData, type PreparedData } from './graphUtils'

export interface GraphControllerCallbacks {
  onCosmographChange: (cosmograph: Cosmograph | null) => void
  onSelect: (point: GraphPoint | null) => void
  onSimulationRunningChange: (isRunning: boolean) => void
  onStats: (stats: { points: number; links: number }) => void
  onStatusChange: (status: GraphStatus) => void
}

export class GraphController {
  private readonly callbacks: GraphControllerCallbacks
  private cosmograph: Cosmograph | null = null
  private container: HTMLDivElement | null = null
  private pendingConfig: CosmographConfig | null = null
  private preparedData: PreparedData | null = null
  private pointById = new Map<string, GraphPoint>()
  private hasSelection = false
  private requestId = 0
  private isDestroyed = false

  constructor(callbacks: GraphControllerCallbacks) {
    this.callbacks = callbacks
  }

  setContainer(container: HTMLDivElement | null): void {
    if (this.isDestroyed) return
    this.container = container

    if (!container) {
      this.teardownCosmograph()
      return
    }

    void this.applyPendingConfig()
  }

  setGraphData(points: readonly GraphPoint[], links: readonly GraphLink[]): void {
    if (this.isDestroyed) return

    this.pointById = new Map(points.map((point) => [point.id, point]))
    this.callbacks.onSelect(null)

    const requestId = ++this.requestId

    if (points.length === 0) {
      this.preparedData = null
      this.pendingConfig = null
      this.callbacks.onStatusChange({ kind: 'empty', reason: 'No points to render' })
      this.callbacks.onStats({ points: 0, links: 0 })
      this.teardownCosmograph()
      return
    }

    this.callbacks.onStatusChange({ kind: 'loading' })

    void (async () => {
      try {
        const result = await prepareGraphData(points, links)
        if (this.isDestroyed || requestId !== this.requestId) return

        this.callbacks.onStatusChange(result.status)

        if (result.status.kind !== 'ready' || !result.prepared) {
          this.preparedData = null
          if (result.status.kind === 'empty') {
            this.callbacks.onStats({ points: 0, links: 0 })
          }
          this.pendingConfig = null
          this.teardownCosmograph()
          return
        }

        this.callbacks.onStats(result.status.stats)
        this.preparedData = result.prepared
        this.pendingConfig = buildGraphConfig({
          prepared: result.prepared,
          hasSelection: this.hasSelection,
        })

        await this.applyPendingConfig()
      } catch (err) {
        if (this.isDestroyed || requestId !== this.requestId) return
        this.preparedData = null
        this.pendingConfig = null
        this.callbacks.onStatusChange({
          kind: 'error',
          message: err instanceof Error ? err.message : String(err),
        })
        this.teardownCosmograph()
      }
    })()
  }

  setHasSelection(hasSelection: boolean): void {
    if (this.isDestroyed) return
    if (this.hasSelection === hasSelection) return

    this.hasSelection = hasSelection

    if (!this.preparedData) return
    this.pendingConfig = buildGraphConfig({
      prepared: this.preparedData,
      hasSelection: this.hasSelection,
    })
    void this.applyPendingConfig()
  }

  destroy(): void {
    if (this.isDestroyed) return
    this.isDestroyed = true
    this.requestId += 1
    this.pendingConfig = null
    this.teardownCosmograph()
  }

  private async applyPendingConfig(): Promise<void> {
    if (this.isDestroyed) return
    if (!this.container || !this.pendingConfig) return

    const runtimeConfig: CosmographConfig = {
      ...this.pendingConfig,
      onPointClick: (index: number) => this.handlePointClick(index),
      onBackgroundClick: (_event: MouseEvent) => this.callbacks.onSelect(null),
      onSimulationStart: () => this.callbacks.onSimulationRunningChange(true),
      onSimulationUnpause: () => this.callbacks.onSimulationRunningChange(true),
      onSimulationPause: () => this.callbacks.onSimulationRunningChange(false),
      onSimulationEnd: () => this.callbacks.onSimulationRunningChange(false),
    }

    if (!this.cosmograph) {
      const created = new CosmographCore(this.container, runtimeConfig)
      if (this.isDestroyed || !this.container) {
        void created.destroy()
        return
      }
      this.cosmograph = created
      this.callbacks.onCosmographChange(created)
      return
    }

    await this.cosmograph.setConfig(runtimeConfig)
  }

  private handlePointClick(index: number): void {
    const cosmograph = this.cosmograph
    if (!cosmograph) return

    void cosmograph.getPointIdsByIndices([index]).then((ids) => {
      const id = ids?.[0]
      this.callbacks.onSelect(id ? (this.pointById.get(id) ?? null) : null)
    })
  }

  private teardownCosmograph(): void {
    const cosmograph = this.cosmograph
    if (!cosmograph) return

    this.cosmograph = null
    this.callbacks.onCosmographChange(null)
    void cosmograph.destroy()
  }
}
