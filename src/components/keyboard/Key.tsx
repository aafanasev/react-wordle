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
    'flex items-center justify-center rounded text-xs font-bold cursor-pointer select-none dark:text-white',
    withSwitch ? 'w-full h-full' : 'mx-0.5',
    {
      'transition ease-in-out': isRevealing,
      'bg-slate-200 dark:bg-slate-600 hover:bg-slate-300 active:bg-slate-400 group-active:bg-slate-400':
        !status,
      'bg-slate-400 dark:bg-slate-800 text-white': status === 'absent',
      'bg-green-500 hover:bg-green-600 active:bg-green-700 group-active:bg-green-700 text-white':
        status === 'correct',
      'bg-yellow-500 hover:bg-yellow-600 active:bg-yellow-700 group-active:bg-yellow-700 text-white':
        status === 'present',
    }
  )

  const size = { width: `${width}px`, height: `${height}px` }

  const styles = {
    transitionDelay: isRevealing ? `${keyDelayMs}ms` : 'unset',
    ...(withSwitch ? {} : size),
  }

  const handleClick: React.MouseEventHandler<HTMLElement> = (event) => {
    if (isVibrationOn) {
      vibrate()
    }
    onClick(value)
    event.currentTarget.blur()
  }

  const button = (
    <button style={styles} className={classes} onClick={handleClick}>
      {children || value}
    </button>
  )

  if (!withSwitch) {
    return button
  }

  // an invisible switch label covers the button to get haptics on iOS; the
  // button stays reachable for assistive technologies
  return (
    <div style={size} className="group relative mx-0.5">
      {button}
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
