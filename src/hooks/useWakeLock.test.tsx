import { act, render, fireEvent } from '@testing-library/react'
import { useWakeLock } from './useWakeLock'
import { WAKE_LOCK_IDLE_MS } from '../constants/settings'

const Game = ({ isActive }: { isActive: boolean }) => {
  useWakeLock(isActive)
  return null
}

const release = jest.fn()
const request = jest.fn()

const flush = () => act(async () => {})

const setVisibility = (value: string) => {
  Object.defineProperty(document, 'visibilityState', {
    configurable: true,
    value,
  })
  fireEvent(document, new Event('visibilitychange'))
}

beforeEach(() => {
  jest.useFakeTimers()
  release.mockReset()
  request.mockReset().mockImplementation(async () => {
    const sentinel = {
      released: false,
      release: async () => {
        sentinel.released = true
        release()
      },
    }
    return sentinel
  })
  Object.defineProperty(navigator, 'wakeLock', {
    configurable: true,
    value: { request },
  })
  Object.defineProperty(document, 'visibilityState', {
    configurable: true,
    value: 'visible',
  })
})

afterEach(() => {
  jest.useRealTimers()
})

test('holds the lock only while active', async () => {
  const { rerender } = render(<Game isActive={true} />)
  await flush()
  expect(request).toHaveBeenCalledTimes(1)

  rerender(<Game isActive={false} />)
  expect(release).toHaveBeenCalledTimes(1)
  fireEvent.click(document)
  expect(request).toHaveBeenCalledTimes(1)
})

test('releases when idle and reacquires on interaction', async () => {
  render(<Game isActive={true} />)
  await flush()
  fireEvent.click(document)
  expect(request).toHaveBeenCalledTimes(1)

  jest.advanceTimersByTime(WAKE_LOCK_IDLE_MS)
  expect(release).toHaveBeenCalledTimes(1)

  fireEvent.click(document)
  expect(request).toHaveBeenCalledTimes(2)
  await flush()
})

test('reacquires when the page becomes visible again', async () => {
  render(<Game isActive={true} />)
  await flush()
  setVisibility('hidden')
  expect(release).toHaveBeenCalledTimes(1)
  setVisibility('visible')
  expect(request).toHaveBeenCalledTimes(2)
  await flush()
})

test('retries on interaction after a denied request', async () => {
  request.mockRejectedValueOnce(new Error('NotAllowedError'))
  render(<Game isActive={true} />)
  await flush()
  fireEvent.click(document)
  expect(request).toHaveBeenCalledTimes(2)
  await flush()
})

test('releases a lock granted after unmount', async () => {
  const { unmount } = render(<Game isActive={true} />)
  unmount()
  await flush()
  expect(release).toHaveBeenCalledTimes(1)
})

test('does nothing without wake lock support', () => {
  Object.defineProperty(navigator, 'wakeLock', {
    configurable: true,
    value: undefined,
  })
  expect(() => render(<Game isActive={true} />)).not.toThrow()
})
