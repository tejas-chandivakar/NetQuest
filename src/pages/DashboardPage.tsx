import { Link } from 'react-router-dom'
import { TRACKS, allLessons } from '../data/courses'
import type { Track } from '../data/courses'
import { useApp } from '../store/useApp'
import { useT } from '../lib/i18n'
import { LESSONS } from '../lessons/registry'

const L = {
  title: { gu: 'ડેશબોર્ડ', hi: 'डैशबोर्ड', en: 'Dashboard' },
  subtitle: {
    gu: 'તમારી progress — બધા tracks એક નજરમાં',
    hi: 'आपकी progress — सारे tracks एक नज़र में',
    en: 'Your progress — all tracks at a glance',
  },
  completed: { gu: 'પૂર્ણ', hi: 'पूर्ण', en: 'completed' },
  lessons: { gu: 'પાઠ', hi: 'पाठ', en: 'lessons' },
  overall: { gu: 'કુલ Progress', hi: 'कुल Progress', en: 'Overall Progress' },
  review: { gu: '📝 Review કરો', hi: '📝 Review करो', en: '📝 Review' },
  reviewDesc: {
    gu: 'Spaced repetition — ભૂલાતા concepts ફરી practice',
    hi: 'Spaced repetition — भूलते concepts फिर practice',
    en: 'Spaced repetition — practice concepts before you forget',
  },
  noProgress: {
    gu: 'હજુ કોઈ lesson પૂરું નથી — કોઈ track શરૂ કરો!',
    hi: 'अभी कोई lesson पूरा नहीं — कोई track शुरू करो!',
    en: 'No lessons completed yet — start a track!',
  },
  startReview: { gu: 'Review શરૂ કરો', hi: 'Review शुरू करो', en: 'Start Review' },
  streakLabel: { gu: 'Streak', hi: 'Streak', en: 'Streak' },
  daysActive: { gu: 'દિવસ', hi: 'दिन', en: 'days' },
  questionsAvail: { gu: 'Review questions', hi: 'Review questions', en: 'Review questions' },
}

const ACCENT_MAP: Record<string, string> = {
  beginner: 'var(--nq-beginner)',
  ccna: 'var(--nq-ccna)',
  ccnp: 'var(--nq-ccnp)',
}

function TrackCard({ track }: { track: Track }) {
  const t = useT()
  const { completed } = useApp()
  const lessons = allLessons(track)
  const done = lessons.filter((l) => completed[l.id]).length
  const total = lessons.length
  const pct = total > 0 ? Math.round((done / total) * 100) : 0
  const accent = ACCENT_MAP[track.id] ?? 'var(--nq-text-mute)'

  return (
    <Link
      to={`/track/${track.id}`}
      className="nq-panel p-5 hover:ring-2 ring-[var(--nq-border)] transition-shadow block"
    >
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-bold text-lg" style={{ color: accent }}>
          {t(track.title)}
        </h3>
        <span className="text-sm font-mono text-[var(--nq-text-mute)]">
          {done}/{total}
        </span>
      </div>
      <div className="w-full h-3 rounded-full bg-[var(--nq-surface)] overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{ width: `${pct}%`, backgroundColor: accent }}
        />
      </div>
      <div className="mt-2 flex justify-between text-xs text-[var(--nq-text-mute)]">
        <span>{pct}% {t(L.completed)}</span>
        <span>{total} {t(L.lessons)}</span>
      </div>
    </Link>
  )
}

function countReviewQuestions(completed: Record<string, boolean>) {
  let count = 0
  for (const id of Object.keys(completed)) {
    if (completed[id] && LESSONS[id]?.check) count++
  }
  return count
}

export default function DashboardPage() {
  const t = useT()
  const { completed } = useApp()

  const totalLessons = TRACKS.reduce((sum, tr) => sum + allLessons(tr).length, 0)
  const totalDone = TRACKS.reduce(
    (sum, tr) => sum + allLessons(tr).filter((l) => completed[l.id]).length,
    0,
  )
  const overallPct = totalLessons > 0 ? Math.round((totalDone / totalLessons) * 100) : 0
  const reviewCount = countReviewQuestions(completed)

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <header className="text-center space-y-2">
        <h1 className="text-3xl font-black tracking-tight">{t(L.title)}</h1>
        <p className="text-[var(--nq-text-mute)]">{t(L.subtitle)}</p>
      </header>

      {/* Overall stats row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="nq-panel p-5 text-center">
          <div className="text-4xl font-black" style={{ color: 'var(--nq-ok)' }}>
            {overallPct}%
          </div>
          <div className="text-sm text-[var(--nq-text-mute)] mt-1">{t(L.overall)}</div>
        </div>
        <div className="nq-panel p-5 text-center">
          <div className="text-4xl font-black" style={{ color: 'var(--nq-ccna)' }}>
            {totalDone}
          </div>
          <div className="text-sm text-[var(--nq-text-mute)] mt-1">
            {t(L.lessons)} {t(L.completed)}
          </div>
        </div>
        <div className="nq-panel p-5 text-center">
          <div className="text-4xl font-black" style={{ color: 'var(--nq-ccnp)' }}>
            {reviewCount}
          </div>
          <div className="text-sm text-[var(--nq-text-mute)] mt-1">{t(L.questionsAvail)}</div>
        </div>
      </div>

      {/* Track cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {TRACKS.map((track) => (
          <TrackCard key={track.id} track={track} />
        ))}
      </div>

      {/* Review CTA */}
      {totalDone > 0 ? (
        <Link
          to="/review"
          className="nq-panel p-6 flex flex-col sm:flex-row items-center justify-between gap-4 hover:ring-2 ring-[var(--nq-border)] transition-shadow"
        >
          <div>
            <h3 className="font-bold text-lg">{t(L.review)}</h3>
            <p className="text-sm text-[var(--nq-text-mute)]">{t(L.reviewDesc)}</p>
          </div>
          <span className="px-5 py-2 rounded-full font-bold text-sm bg-[var(--nq-ccnp)] text-white shrink-0">
            {t(L.startReview)} →
          </span>
        </Link>
      ) : (
        <p className="text-center text-[var(--nq-text-mute)] py-8">{t(L.noProgress)}</p>
      )}
    </div>
  )
}
