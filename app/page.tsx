'use client'

import { useEffect, useState } from 'react'
import Navigation, { type Screen } from '@/components/Navigation'
import CaptureScreen from '@/components/CaptureScreen'
import InboxScreen from '@/components/InboxScreen'
import TodayScreen from '@/components/TodayScreen'
import CalendarScreen from '@/components/CalendarScreen'
import type { Task } from '@/lib/supabase'

export default function Home() {
  const [activeScreen, setActiveScreen] = useState<Screen>('capture')
  const [tasks, setTasks] = useState<Task[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    loadTasks()
  }, [])

  const loadTasks = async () => {
    try {
      setIsLoading(true)
      const response = await fetch('/api/tasks')
      const data = await response.json()
      setTasks(data || [])
    } catch (err) {
      setError('Failed to load tasks')
      console.error(err)
    } finally {
      setIsLoading(false)
    }
  }

  const handleBrainDump = async (brainDump: string) => {
    try {
      const response = await fetch('/api/brain-dump', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ brainDump }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to process brain dump')
      }

      setTasks([...data, ...tasks])
      setActiveScreen('inbox')
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : 'Failed to generate plan. Please try again.'
      throw new Error(errorMessage)
    }
  }

  const handleToggleTask = async (id: string, completed: boolean) => {
    try {
      const response = await fetch(`/api/tasks/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ completed }),
      })

      if (!response.ok) throw new Error('Failed to update task')

      const updatedTask = await response.json()
      setTasks(tasks.map((t) => (t.id === id ? updatedTask : t)))
    } catch (err) {
      setError('Failed to update task')
      console.error(err)
    }
  }

  const handleUpdateTask = async (id: string, updates: Partial<Task>) => {
    try {
      const response = await fetch(`/api/tasks/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      })

      if (!response.ok) throw new Error('Failed to update task')

      const updatedTask = await response.json()
      setTasks(tasks.map((t) => (t.id === id ? updatedTask : t)))
    } catch (err) {
      setError('Failed to update task')
      console.error(err)
      throw err
    }
  }

  const handleDeleteTask = async (id: string) => {
    try {
      const response = await fetch(`/api/tasks/${id}`, {
        method: 'DELETE',
      })

      if (!response.ok) throw new Error('Failed to delete task')

      setTasks(tasks.filter((t) => t.id !== id))
    } catch (err) {
      setError('Failed to delete task')
      console.error(err)
    }
  }

  const inboxCount = tasks.filter((t) => !t.completed).length

  return (
    <div className="flex flex-col-reverse md:flex-row h-screen overflow-hidden">
      {/* Navigation */}
      <Navigation
        activeScreen={activeScreen}
        onScreenChange={setActiveScreen}
        inboxCount={inboxCount}
      />

      {/* Main content */}
      <div className="flex-1 overflow-y-auto">
        {error && (
          <div className="bg-red-50 border-b border-red-200 text-red-700 px-4 py-3 text-sm">
            {error}
            <button
              onClick={() => setError('')}
              className="ml-2 font-semibold hover:underline"
            >
              Dismiss
            </button>
          </div>
        )}

        {activeScreen === 'capture' && (
          <CaptureScreen onSubmit={handleBrainDump} isLoading={isLoading} />
        )}

        {activeScreen === 'inbox' && (
          <InboxScreen
            tasks={tasks}
            onApprove={() => {}}
            onDelete={handleDeleteTask}
            onUpdate={handleUpdateTask}
            isLoading={isLoading}
          />
        )}

        {activeScreen === 'today' && (
          <TodayScreen
            tasks={tasks}
            onToggle={handleToggleTask}
            onDelete={handleDeleteTask}
            onUpdate={handleUpdateTask}
            isLoading={isLoading}
          />
        )}

        {activeScreen === 'calendar' && (
          <CalendarScreen tasks={tasks} />
        )}
      </div>
    </div>
  )
}
