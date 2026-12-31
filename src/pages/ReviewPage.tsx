import { useState, useMemo, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { useApp } from '../store/useApp'
import { useT } from '../lib/i18n'
import { LESSONS } from '../lessons/registry'
import type { QuickCheck } from '../components/AnimatedLesson'
import { findLesson } from '../data/courses'
import { rich } from '../components/Prose'

const L = {
  title: { gu: 'Spaced Review', hi: 'Spaced Review', en: 'Spaced Review' },
  subtitle: {
    gu: 'પૂર્ણ થયેલા lessons ના concepts ફરી ચકાસો',
    hi: 'पूरे किए lessons के concepts फिर जांचो',
    en: 'Review concepts from lessons you have completed',
  },
  noQuestions: {
    gu: 'Review mate lessons પૂરા કરો — દરેક lesson ના end માં question છે.',
    hi: 'Review के लिए lessons पूरे करो — हर lesson के end में question है।',
    en: 'Complete lessons to unlock review — each lesson has an end-of-lesson question.',
  },
  question: { gu: 'પ્રશ્ન', hi: 'प्रश्न', en: 'Question' },
  of: { gu: 'માંથી', hi: 'में से', en: 'of' },
  correct: { gu: '✓ સાચું!', hi: '✓ सही!', en: '✓ Correct!' },
  wrong: { gu: '✗ ખોટું', hi: '✗ ग़लत', en: '✗ Wrong' },
  next: { gu: 'આગળ', hi: 'आगे', en: 'Next' },
  finish: { gu: 'પૂર્ણ', hi: 'पूर्ण', en: 'Finish' },
  score: { gu: 'Score', hi: 'Score', en: 'Score' },
  tryAgain: { gu: 'ફરી કરો', hi: 'फिर करो', en: 'Try Again' },
  backToDash: { gu: 'Dashboard', hi: 'Dashboard', en: 'Dashboard' },
  fromLesson: { gu: 'Lesson:', hi: 'Lesson:', en: 'Lesson:' },
  great: { gu: 'શાબાશ! બધું યાદ છે.', hi: 'शाबाश! सब याद है।', en: 'Great! You remember everything.' },
  good: { gu: 'સારું! થોડી practice અને.', hi: 'अच्छा! थोड़ी practice और।', en: 'Good! A bit more practice.' },
  needsWork: { gu: 'ફરી lessons review કરો.', hi: 'फिर lessons review करो।', en: 'Review those lessons again.' },
}

interface ReviewItem {
  lessonId: string
  lessonTitle: string
  check: QuickCheck
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

function QuestionCard({
  item,
  index,
  total,
  onAnswer,
}: {
  item: ReviewItem
  index: number
  total: number
  onAnswer: (correct: boolean) => void
}) {
  const t = useT()
  const [picked, setPicked] = useState<number | null>(null)
  const isRight = picked === item.check.answer

  return (
    <div className="nq-panel p-6 space-y-5 max-w-2xl mx-auto">
      <div className="flex items-center justify-between text-sm text-[var(--nq-text-mute)]">
        <span>
          {t(L.question)} {index + 1} {t(L.of)} {total}
        </span>
        <Link
          to={`/lesson/${item.lessonId}`}
          className="underline hover:text-[var(--nq-ccna)]"
        >
          {t(L.fromLesson)} {item.lessonTitle}
        </Link>
      </div>

      <h2 className="text-lg font-bold leading-snug">{rich(t(item.check.q))}</h2>

      <div className="space-y-2">
        {item.check.options.map((opt, i) => {
          const chosen = picked === i
          const isCorrectOpt = i === item.check.answer
          let border = 'border-[var(--nq-border)]'
          if (picked !== null) {
            if (isCorrectOpt) border = 'border-[var(--nq-ok)] ring-2 ring-[var(--nq-ok)]'
            else if (chosen) border = 'border-[var(--nq-warn)] ring-2 ring-[var(--nq-warn)]'
          }
          return (
            <button
              key={i}
              disabled={picked !== null}
              onClick={() => {
                setPicked(i)
              }}
              className={`w-full text-left px-4 py-3 rounded-lg border-2 transition-colors ${border} ${
                picked === null ? 'hover:bg-[var(--nq-surface)] cursor-pointer' : ''
              }`}
            >
              {rich(t(opt))}
            </button>
          )
        })}
      </div>

      {picked !== null && (
        <div className="space-y-3">
          <div className={`font-bold ${isRight ? 'text-[var(--nq-ok)]' : 'text-[var(--nq-warn)]'}`}>
            {isRight ? t(L.correct) : t(L.wrong)}
          </div>
          <p className="text-sm text-[var(--nq-text-mute)] leading-relaxed">
            {rich(t(item.check.explain))}
          </p>
          <button
            onClick={() => onAnswer(isRight)}
            className="px-5 py-2 rounded-full font-bold text-sm bg-[var(--nq-ccnp)] text-white"
          >
            {index < total - 1 ? t(L.next) : t(L.finish)} →
          </button>
        </div>
      )}
    </div>
  )
}

function ScoreSummary({
  correct,
  total,
  onRetry,
}: {
  correct: number
  total: number
  onRetry: () => void
}) {
  const t = useT()
  const pct = Math.round((correct / total) * 100)
  const message = pct >= 80 ? L.great : pct >= 50 ? L.good : L.needsWork
  const color = pct >= 80 ? 'var(--nq-ok)' : pct >= 50 ? 'var(--nq-ccna)' : 'var(--nq-warn)'

  return (
    <div className="nq-panel p-8 text-center space-y-5 max-w-md mx-auto">
      <div className="text-6xl font-black" style={{ color }}>
        {pct}%
      </div>
      <div className="text-sm text-[var(--nq-text-mute)]">
        {correct}/{total} {t(L.correct).replace('✓ ', '')}
      </div>
      <p className="font-bold">{t(message)}</p>
      <div className="flex gap-3 justify-center">
        <button
          onClick={onRetry}
          className="px-5 py-2 rounded-full font-bold text-sm bg-[var(--nq-ccnp)] text-white"
        >
          {t(L.tryAgain)}
        </button>
        <Link
          to="/dashboard"
          className="px-5 py-2 rounded-full font-bold text-sm border-2 border-[var(--nq-border)]"
        >
          {t(L.backToDash)}
        </Link>
      </div>
    </div>
  )
}

export default function ReviewPage() {
  const t = useT()
  const { completed } = useApp()
  const [current, setCurrent] = useState(0)
  const [score, setScore] = useState(0)
  const [done, setDone] = useState(false)
  const [seed, setSeed] = useState(0)

  const items: ReviewItem[] = useMemo(() => {
    const pool: ReviewItem[] = []
    for (const id of Object.keys(completed)) {
      if (!completed[id]) continue
      const spec = LESSONS[id]
      if (!spec?.check) continue
      const info = findLesson(id)
      pool.push({
        lessonId: id,
        lessonTitle: info ? t(info.lesson.title) : id,
        check: spec.check,
      })
    }
    return shuffle(pool).slice(0, 10)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [completed, seed])

  const handleAnswer = useCallback(
    (correct: boolean) => {
      if (correct) setScore((s) => s + 1)
      if (current >= items.length - 1) {
        setDone(true)
      } else {
        setCurrent((c) => c + 1)
      }
    },
    [current, items.length],
  )

  const retry = useCallback(() => {
    setCurrent(0)
    setScore(0)
    setDone(false)
    setSeed((s) => s + 1)
  }, [])

  if (items.length === 0) {
    return (
      <div className="max-w-2xl mx-auto text-center space-y-6 py-12">
        <h1 className="text-3xl font-black">{t(L.title)}</h1>
        <p className="text-[var(--nq-text-mute)]">{t(L.noQuestions)}</p>
        <Link
          to="/"
          className="inline-block px-5 py-2 rounded-full font-bold text-sm bg-[var(--nq-beginner)] text-white"
        >
          Tracks →
        </Link>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <header className="text-center space-y-2">
        <h1 className="text-3xl font-black tracking-tight">{t(L.title)}</h1>
        <p className="text-[var(--nq-text-mute)]">{t(L.subtitle)}</p>
      </header>

      {/* Progress bar */}
      <div className="w-full h-2 rounded-full bg-[var(--nq-surface)] overflow-hidden">
        <div
          className="h-full rounded-full bg-[var(--nq-ccnp)] transition-all duration-300"
          style={{ width: `${((done ? items.length : current) / items.length) * 100}%` }}
        />
      </div>

      {done ? (
        <ScoreSummary correct={score} total={items.length} onRetry={retry} />
      ) : (
        <QuestionCard
          key={`${seed}-${current}`}
          item={items[current]}
          index={current}
          total={items.length}
          onAnswer={handleAnswer}
        />
      )}
    </div>
  )
}
