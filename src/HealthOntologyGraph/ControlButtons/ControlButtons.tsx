import type { Cosmograph } from '@cosmograph/cosmograph'

import styles from './ControlButtons.module.css'

interface ControlButtonsProps {
  cosmograph: Cosmograph | null
  isRunning: boolean
}

export function ControlButtons({ cosmograph, isRunning }: ControlButtonsProps) {
  const togglePause = () => {
    if (!cosmograph) return
    if (isRunning) cosmograph.pause()
    else cosmograph.start()
  }

  return (
    <div className={styles.controls}>
      <button className={styles.button} onClick={() => cosmograph?.fitView()} type="button">
        Fit view
      </button>
      <button className={styles.button} onClick={togglePause} type="button">
        {isRunning ? 'Pause' : 'Resume'}
      </button>
    </div>
  )
}
