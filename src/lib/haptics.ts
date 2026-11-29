import { KEY_VIBRATION_MS } from '../constants/settings'

// Android. iOS has no Vibration API, see hasSwitchHaptics
export const vibrate = () => {
  navigator.vibrate?.(KEY_VIBRATION_MS)
}

/**
 * iOS plays a haptic tick when the user toggles a native switch, which is the
 * only haptic available to web pages there. The tap itself has to land on the
 * switch or its label: iOS ignores toggles made from code.
 */
export const hasSwitchHaptics = () =>
  'switch' in HTMLInputElement.prototype && navigator.maxTouchPoints > 0
