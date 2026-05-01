import type { GraphStatus } from '../types'

import styles from './GraphPlaceholder.module.css'

interface GraphPlaceholderProps {
  status: Exclude<GraphStatus, { kind: 'ready' }>
}

export function GraphPlaceholder({ status }: GraphPlaceholderProps) {
  const message =
    status.kind === 'loading'
      ? 'Preparing graph…'
      : status.kind === 'empty'
        ? status.reason
        : `Failed to prepare graph: ${status.message}`
  return <div className={styles.placeholder}>{message}</div>
}
