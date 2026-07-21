'use client'

import { useState } from 'react'
import { Zap, X } from 'lucide-react'
import type { Task } from '@/lib/supabase'

interface TaskFormProps {
  onSubmit: (tasks: Task[]) => Promise<void>
  isLoading?: boolean
}

export default function TaskForm({ onSubmit, isLoading }: TaskFormProps) {
  const [brainDump, setBrainDump] = useState('')
  const [isOpen, setIsOpen] = useState(false)
  const [error, setError] = useState('')
  const [isProcessing, setIsProcessing] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!brainDump.trim()) return

    setIsProcessing(true)
    setError('')

    try {
      const response = await fetch('/api/brain-dump', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          brainDump: brainDump.trim(),
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to process brain dump')
      }

      await onSubmit(data)

      setBrainDump('')
      setIsOpen(false)
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to generate plan. Please try again.'
      setError(errorMessage)
      console.error('Brain dump error:', err)
    } finally {
      setIsProcessing(false)
    }
  }

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-8 right-6 md:bottom-8 md:right-8 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-full w-14 h-14 flex items-center justify-center shadow-lg hover:shadow-xl transition-all duration-200 active:scale-95"
        title="What's on your mind?"
      >
        <Zap className="w-6 h-6" />
      </button>
    )
  }

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40 md:relative md:bg-transparent md:backdrop-blur-none md:z-auto md:inset-auto md:border-0">
      <div className="fixed bottom-0 left-0 right-0 md:relative md:bottom-auto md:left-auto md:right-auto bg-white rounded-t-2xl md:rounded-lg p-6 md:p-4 md:mb-4 md:border md:border-gray-200 md:shadow-sm animate-in slide-in-from-bottom-5">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">
              What's on your mind?
            </h3>
            <button
              type="button"
              onClick={() => {
                setIsOpen(false)
                setError('')
              }}
              className="text-gray-500 hover:text-gray-700"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <p className="text-sm text-gray-600">Just dump all your thoughts, tasks, and ideas...</p>

          <textarea
            placeholder="I need to book a dentist appointment, finish the quarterly report by Friday, buy dog food..."
            value={brainDump}
            onChange={(e) => setBrainDump(e.target.value)}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none h-32 md:h-24"
            autoFocus
          />

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
              {error}
            </div>
          )}

          <div className="flex gap-2 pt-2">
            <button
              type="submit"
              disabled={isProcessing || isLoading || !brainDump.trim()}
              className="flex-1 bg-gradient-to-r from-blue-500 to-indigo-600 text-white py-3 rounded-lg font-medium hover:shadow-lg disabled:opacity-50 transition-all duration-200"
            >
              {isProcessing || isLoading ? (
                <>
                  <span className="inline-block animate-spin mr-2">⚡</span>
                  Creating plan...
                </>
              ) : (
                'Create My Plan'
              )}
            </button>
            <button
              type="button"
              onClick={() => {
                setIsOpen(false)
                setError('')
              }}
              className="flex-1 bg-gray-200 text-gray-700 py-3 rounded-lg font-medium hover:bg-gray-300 transition-colors"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
