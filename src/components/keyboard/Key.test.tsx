import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Key } from './Key'
import { KEY_VIBRATION_MS } from '../../constants/settings'

const define = (target: object, name: string, value: unknown) =>
  Object.defineProperty(target, name, { configurable: true, value })

const remove = (target: object, name: string) =>
  Reflect.deleteProperty(target, name)

afterEach(() => {
  remove(navigator, 'vibrate')
  remove(navigator, 'maxTouchPoints')
  remove(HTMLInputElement.prototype, 'switch')
})

test('vibrates on tap where the Vibration API is supported', () => {
  const vibrate = jest.fn()
  define(navigator, 'vibrate', vibrate)
  const onClick = jest.fn()
  render(<Key value="А" onClick={onClick} isVibrationOn={true} />)

  userEvent.click(screen.getByRole('button'))
  expect(vibrate).toHaveBeenCalledWith(KEY_VIBRATION_MS)
  expect(onClick).toHaveBeenCalledTimes(1)
})

test('works without any haptics support', () => {
  const onClick = jest.fn()
  const { container } = render(
    <Key value="А" onClick={onClick} isVibrationOn={true} />
  )

  expect(container.querySelector('input')).toBeNull()
  userEvent.click(screen.getByRole('button'))
  expect(onClick).toHaveBeenCalledTimes(1)
})

test('types exactly one letter per tap through the iOS switch', () => {
  define(HTMLInputElement.prototype, 'switch', false)
  define(navigator, 'maxTouchPoints', 5)
  const onClick = jest.fn()
  const { container } = render(
    <Key value="А" onClick={onClick} isVibrationOn={true} />
  )

  expect(container.querySelector('input')).toHaveAttribute('switch')
  const label = container.querySelector('label')!
  userEvent.click(label)
  expect(onClick).toHaveBeenCalledTimes(1)
  userEvent.click(label)
  expect(onClick).toHaveBeenCalledTimes(2)

  // e.g. VoiceOver activates the button itself
  userEvent.click(screen.getByRole('button'))
  expect(onClick).toHaveBeenCalledTimes(3)
})

test('has no haptics when vibration is turned off', () => {
  const vibrate = jest.fn()
  define(navigator, 'vibrate', vibrate)
  define(HTMLInputElement.prototype, 'switch', false)
  define(navigator, 'maxTouchPoints', 5)
  const onClick = jest.fn()
  const { container } = render(
    <Key value="А" onClick={onClick} isVibrationOn={false} />
  )

  expect(container.querySelector('input')).toBeNull()
  userEvent.click(screen.getByRole('button'))
  expect(vibrate).not.toHaveBeenCalled()
  expect(onClick).toHaveBeenCalledTimes(1)
})
