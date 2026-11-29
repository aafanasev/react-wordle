import Countdown from 'react-countdown'
import { StatBar } from '../stats/StatBar'
import { Histogram } from '../stats/Histogram'
import { GameStats } from '../../lib/localStorage'
import { X_URL } from '../../constants/settings'
import { postStatusToX, shareStatus, copyStatus } from '../../lib/share'
import { tomorrow } from '../../lib/words'
import { BaseModal } from './BaseModal'
import { XIcon } from '../icons/XIcon'
import { ShareIcon, DuplicateIcon } from '@heroicons/react/outline'
import {
  STATISTICS_TITLE,
  GUESS_DISTRIBUTION_TEXT,
  NEW_WORD_TEXT,
  X_TEXT,
  SHARE_TEXT,
  COPY_TEXT,
} from '../../constants/strings'

type Props = {
  isOpen: boolean
  handleClose: () => void
  guesses: string[]
  gameStats: GameStats
  isGameLost: boolean
  isGameWon: boolean
  handleCopy: () => void
}

export const StatsModal = ({
  isOpen,
  handleClose,
  guesses,
  gameStats,
  isGameLost,
  isGameWon,
  handleCopy,
}: Props) => {
  if (gameStats.totalGames <= 0) {
    return (
      <BaseModal
        title={STATISTICS_TITLE}
        isOpen={isOpen}
        handleClose={handleClose}
      >
        <StatBar gameStats={gameStats} />
      </BaseModal>
    )
  }
  return (
    <BaseModal
      title={STATISTICS_TITLE}
      isOpen={isOpen}
      handleClose={handleClose}
    >
      <StatBar gameStats={gameStats} />
      <h4 className="text-lg leading-6 font-medium text-gray-900 dark:text-gray-100">
        {GUESS_DISTRIBUTION_TEXT}
      </h4>
      <Histogram gameStats={gameStats} />
      {(isGameLost || isGameWon) && (
        <div className="mt-5 sm:mt-6 dark:text-white flex flex-col sm:flex-row">
          <div className="flex flex-col sm:pr-7 self-center">
            <h5>{NEW_WORD_TEXT}</h5>
            <Countdown
              className="text-lg font-medium text-gray-900 dark:text-gray-100"
              date={tomorrow}
              daysInHours={true}
            />
          </div>
          <div className="flex flex-col sm:w-1/2">
            <p>
              Дьоҥҥо кэпсээ{' '}
              <a
                href={X_URL}
                target="_blank"
                rel="noreferrer"
                className="text-blue-500 dark:text-blue-300 font-bold"
              >
                #буордулу
              </a>
            </p>
            <div className="mt-2 flex space-x-2">
              <button
                type="button"
                aria-label={X_TEXT}
                title={X_TEXT}
                className="flex-1 rounded-md border border-transparent shadow-sm py-2 inline-flex items-center justify-center text-white focus:outline-none focus:ring-2 focus:ring-offset-2 bg-sky-600 hover:bg-sky-700 focus:ring-sky-500"
                onClick={() => {
                  postStatusToX(guesses, isGameLost)
                }}
              >
                <XIcon className="h-5 w-5" aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label={SHARE_TEXT}
                title={SHARE_TEXT}
                className="flex-1 rounded-md border border-transparent shadow-sm py-2 inline-flex items-center justify-center text-white focus:outline-none focus:ring-2 focus:ring-offset-2 bg-indigo-600 hover:bg-indigo-700 focus:ring-indigo-500"
                onClick={() => {
                  shareStatus(guesses, isGameLost)
                }}
              >
                <ShareIcon className="h-5 w-5" aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label={COPY_TEXT}
                title={COPY_TEXT}
                className="flex-1 rounded-md border border-transparent shadow-sm py-2 inline-flex items-center justify-center text-white focus:outline-none focus:ring-2 focus:ring-offset-2 bg-green-600 hover:bg-green-700 focus:ring-green-500"
                onClick={() => {
                  copyStatus(guesses, isGameLost)
                  handleCopy()
                }}
              >
                <DuplicateIcon className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      )}
    </BaseModal>
  )
}
