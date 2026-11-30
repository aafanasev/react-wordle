import { ReactNode } from 'react'
import classnames from 'classnames'
import { CharStatus } from '../../lib/statuses'
import { MAX_WORD_LENGTH, REVEAL_TIME_MS } from '../../constants/settings'
import { hasSwitchHaptics, vibrate } from '../../lib/haptics'

type Props = {
  children?: ReactNode
  value: string
  width?: number
  height?: number
  status?: CharStatus
  onClick: (value: string) => void
  isRevealing?: boolean
  isVibrationOn: boolean
}

export const Key = ({
  children,
  status,
  width = 40,
  height = 58,
  value,
  onClick,
  isRevealing,
  isVibrationOn,
}: Props) => {
  const keyDelayMs = REVEAL_TIME_MS * MAX_WORD_LENGTH

  const withSwitch = isVibrationOn && hasSwitchHaptics()

  const classes = classnames(
    'flex items-center justify-center w-full h-full rounded text-xs font-bold cursor-pointer select-none dark:text-white',
    {
      'transition ease-in-out': isRevealing,
      'bg-slate-200 dark:bg-slate-600 hover:bg-slate-300 group-active:bg-slate-400':
        !status,
      'bg-slate-400 dark:bg-slate-800 text-white': status === 'absent',
      'bg-green-500 hover:bg-green-600 group-active:bg-green-700 text-white':
        status === 'correct',
      'bg-yellow-500 hover:bg-yellow-600 group-active:bg-yellow-700 text-white':
        status === 'present',
    }
  )

  const size = { width: `${width}px`, height: `${height}px` }

  const styles = {
    transitionDelay: isRevealing ? `${keyDelayMs}ms` : 'unset',
  }

  const handleClick: React.MouseEventHandler<HTMLElement> = (event) => {
    if (isVibrationOn) {
      vibrate()
    }
    onClick(value)
    event.currentTarget.blur()
  }

  const face = (
    <span style={styles} className={classes}>
      {children || value}
    </span>
  )

  // the root is larger than the visible key: .keyboard-row pads it to fill the
  // gaps between keys, so it has to be the one receiving taps
  if (!withSwitch) {
    return (
      <button style={size} className="group" onClick={handleClick}>
        {face}
      </button>
    )
  }

  // an invisible switch label covers the button to get haptics on iOS; the
  // button stays reachable for assistive technologies
  return (
    <div style={size} className="group relative">
      <button className="block w-full h-full" onClick={handleClick}>
        {face}
      </button>
      <label
        aria-hidden="true"
        className="absolute inset-0 cursor-pointer select-none touch-manipulation"
      >
        <input
          type="checkbox"
          tabIndex={-1}
          className="sr-only"
          onClick={handleClick}
          {...{ switch: '' }}
        />
      </label>
    </div>
  )
}
