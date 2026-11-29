import React from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import App from './App'
import { GAME_TITLE, VIBRATION_TEXT } from './constants/strings'
import { WORDS } from './constants/wordlist'
import { VALID_GUESSES } from './constants/validGuesses'

beforeEach(() => {
  // missing in jsdom, used by modals
  Object.defineProperty(window, 'IntersectionObserver', {
    writable: true,
    value: class {
      observe() {}
      disconnect() {}
    },
  })
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: jest.fn().mockImplementation((query) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: jest.fn(), // deprecated
      removeListener: jest.fn(), // deprecated
      addEventListener: jest.fn(),
      removeEventListener: jest.fn(),
      dispatchEvent: jest.fn(),
    })),
  })
})

test('renders App component', () => {
  render(<App />)
  const linkElement = screen.getByText(GAME_TITLE)
  expect(linkElement).toBeInTheDocument()
})

test('keyboard contains all required letters', () => {
  render(<App />)

  const allKeys = new Set(WORDS.flatMap((word) => word.split('')))
  VALID_GUESSES.flatMap((word) => word.split('')).forEach((letter) =>
    allKeys.add(letter)
  )

  const keyboardKeys = new Set()
  const keyboard = screen.getByTestId('keyboard')
  keyboard.querySelectorAll('button').forEach((button) => {
    if (button.textContent?.length == 1) {
      keyboardKeys.add(button.textContent.toLocaleLowerCase())
    }
  })

  expect(Array.from(keyboardKeys).sort()).toStrictEqual(
    Array.from(allKeys).sort()
  )
})

test('no repeated words in wordlist and validGuesses', () => {
  let validGuesses = new Set(VALID_GUESSES)
  WORDS.forEach((word) => {
    expect(validGuesses).not.toContain(word)
  })
})

test('vibration is on by default and can be turned off', () => {
  localStorage.removeItem('vibration')
  const vibrate = jest.fn()
  Object.defineProperty(navigator, 'vibrate', {
    configurable: true,
    value: vibrate,
  })
  const { container, unmount } = render(<App />)
  const tapKey = () =>
    fireEvent.click(screen.getByTestId('keyboard').querySelector('button')!)

  tapKey()
  expect(vibrate).toHaveBeenCalledTimes(1)

  // info, stats, settings
  fireEvent.click(container.querySelectorAll('svg')[2])
  const toggle = screen.getByLabelText(VIBRATION_TEXT)
  expect(toggle).toBeChecked()
  fireEvent.click(toggle)
  expect(toggle).not.toBeChecked()
  expect(localStorage.getItem('vibration')).toBe('off')

  tapKey()
  expect(vibrate).toHaveBeenCalledTimes(1)

  // the choice survives a restart
  unmount()
  render(<App />)
  tapKey()
  expect(vibrate).toHaveBeenCalledTimes(1)

  localStorage.removeItem('vibration')
  Reflect.deleteProperty(navigator, 'vibrate')
})
