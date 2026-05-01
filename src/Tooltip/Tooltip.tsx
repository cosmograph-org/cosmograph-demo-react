import type { GraphPoint } from '../types'

import styles from './Tooltip.module.css'

const HIDDEN_KEYS = new Set(['id', 'type', 'name', 'color'])
const MAX_ROWS = 8

interface TooltipProps {
  point: GraphPoint
  onClose: () => void
}

export function Tooltip({ point, onClose }: TooltipProps) {
  const entries = Object.entries(point).filter(
    ([key, value]) => !HIDDEN_KEYS.has(key) && value != null,
  )

  return (
    <div className={styles.tooltip}>
      <button
        className={styles.closeButton}
        onClick={onClose}
        type="button"
        aria-label="Close details"
      >
        ×
      </button>
      <div className={styles.kind}>{point.type}</div>
      <div className={styles.title}>{point.name ?? point.id}</div>
      {entries.slice(0, MAX_ROWS).map(([k, v]) => (
        <div key={k} className={styles.row}>
          <span className={styles.rowKey}>{k}</span>
          <span className={styles.rowValue}>{formatValue(v)}</span>
        </div>
      ))}
    </div>
  )
}

function formatValue(v: unknown): string {
  if (v === null || v === undefined) return '—'
  if (typeof v === 'number') return Number.isInteger(v) ? v.toString() : v.toFixed(2)
  if (typeof v === 'string') return v.length > 48 ? `${v.slice(0, 48)}…` : v
  return JSON.stringify(v)
}
