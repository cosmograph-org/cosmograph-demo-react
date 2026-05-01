import {
  prepareCosmographData,
  type CosmographConfig,
  type CosmographDataPrepConfig,
  type CosmographInputData,
} from '@cosmograph/cosmograph'
import { useEffect, useRef, useState } from 'react'

import type { GraphLink, GraphPoint } from '../../types'
import { LINK_INCLUDE_COLUMNS, POINT_INCLUDE_COLUMNS } from '../config'
import { rowCount } from '../rowCount'
import type { GraphStatus } from '../types'

export interface PreparedData {
  points: CosmographInputData
  links: CosmographInputData
  config: Partial<CosmographConfig>
}

interface UsePreparedGraphDataResult {
  prepared: PreparedData | null
  status: GraphStatus
}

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

const EMPTY_RESULT: UsePreparedGraphDataResult = {
  prepared: null,
  status: { kind: 'empty', reason: 'No points to render' },
}

const LOADING_RESULT: UsePreparedGraphDataResult = {
  prepared: null,
  status: { kind: 'loading' },
}

export function usePreparedGraphData(
  points: readonly GraphPoint[],
  links: readonly GraphLink[],
): UsePreparedGraphDataResult {
  const isEmpty = points.length === 0

  const [asyncResult, setAsyncResult] = useState<UsePreparedGraphDataResult>(LOADING_RESULT)
  const requestIdRef = useRef(0)

  useEffect(() => {
    if (isEmpty) {
      requestIdRef.current += 1
      return
    }

    const requestId = ++requestIdRef.current

    void (async () => {
      if (requestId !== requestIdRef.current) return
      setAsyncResult(LOADING_RESULT)

      try {
        const prep = await prepareCosmographData(
          DATA_CONFIG,
          points as unknown as Record<string, unknown>[],
          links as unknown as Record<string, unknown>[],
        )
        if (requestId !== requestIdRef.current) return

        const preparedPoints = prep?.points
        const preparedLinks = prep?.links
        const pointCount = rowCount(preparedPoints)

        if (!preparedPoints || pointCount === 0) {
          setAsyncResult({
            prepared: null,
            status: { kind: 'empty', reason: 'Prepared points were empty' },
          })
          return
        }

        setAsyncResult({
          prepared: {
            points: preparedPoints,
            links: preparedLinks ?? ([] as unknown as CosmographInputData),
            config: (prep?.cosmographConfig ?? {}) as Partial<CosmographConfig>,
          },
          status: {
            kind: 'ready',
            stats: { points: pointCount, links: rowCount(preparedLinks) },
          },
        })
      } catch (err) {
        if (requestId !== requestIdRef.current) return
        setAsyncResult({
          prepared: null,
          status: {
            kind: 'error',
            message: err instanceof Error ? err.message : String(err),
          },
        })
      }
    })()
  }, [points, links, isEmpty])

  return isEmpty ? EMPTY_RESULT : asyncResult
}
