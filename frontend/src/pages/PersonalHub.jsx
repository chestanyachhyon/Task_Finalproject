import { useState } from 'react'
import SectionNav from '../components/SectionNav'
import PageHeader from '../components/PageHeader'
import PersonalTasks from './PersonalTasks'
import HabitTracker from './personal/HabitTracker'
import MoodTracker from './personal/MoodTracker'
import ProductivityAnalytics from './personal/ProductivityAnalytics'
import GamificationPanel from './personal/GamificationPanel'
import AiGoalsAssistant from './personal/AiGoalsAssistant'

const SECTIONS = [
  {
    id: 'tasks',
    title: 'Tasks',
    subtitle: 'Personal to-dos',
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75}
          d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
      </svg>
    ),
  },
  {
    id: 'habits',
    title: 'Habit Tracker',
    subtitle: 'Water, exercise & more',
    icon: <span className="text-lg">💧</span>,
  },
  {
    id: 'mood',
    title: 'Mood',
    subtitle: 'Track & analyze',
    icon: <span className="text-lg">😀</span>,
  },
  {
    id: 'analytics',
    title: 'Analytics',
    subtitle: 'Charts & progress',
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75}
          d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
      </svg>
    ),
  },
  {
    id: 'gamification',
    title: 'Gamification',
    subtitle: 'XP, badges & streaks',
    icon: <span className="text-lg">🏆</span>,
  },
  {
    id: 'ai',
    title: 'AI Goals',
    subtitle: 'Chat & milestones',
    icon: <span className="text-lg">🤖</span>,
  },
]

export default function PersonalHub({ onLock, onChangePin }) {
  const [active, setActive] = useState('tasks')

  return (
    <div className="max-w-6xl page-shell">
      <PageHeader
        title="Personal Hub"
        subtitle="Tasks, habits, mood, analytics & AI goals"
        action={
          <div className="flex gap-2">
            {onChangePin && (
              <button type="button" onClick={onChangePin} className="btn-secondary text-sm">Change PIN</button>
            )}
            {onLock && (
              <button type="button" onClick={onLock} className="btn-secondary text-sm">🔒 Lock</button>
            )}
          </div>
        }
      />

      <div className="flex flex-col lg:flex-row gap-4 sm:gap-6 items-stretch lg:items-start w-full">
        <SectionNav sections={SECTIONS} active={active} onSelect={setActive} />

        <div className="flex-1 min-w-0 w-full">
          {active === 'tasks' && <PersonalTasks embedded />}
          {active === 'habits' && <HabitTracker />}
          {active === 'mood' && <MoodTracker />}
          {active === 'analytics' && <ProductivityAnalytics />}
          {active === 'gamification' && <GamificationPanel />}
          {active === 'ai' && <AiGoalsAssistant />}
        </div>
      </div>
    </div>
  )
}
