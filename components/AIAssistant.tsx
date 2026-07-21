'use client'

import { useState } from 'react'
import { Sparkles, X } from 'lucide-react'
import type { Task } from '@/lib/supabase'

interface AIAssistantProps {
  tasks: Task[]
}

interface Suggestion {
  suggestions: string[]
  optimizedSchedule: string[]
}

export default function AIAssistant({ tasks }: AIAssistantProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [suggestion, setSuggestion] = useState<Suggestion | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')

  const handleGetSuggestions = async () => {
    if (tasks.length === 0) {
      setError('Add some tasks first!')
      return
    }

    setIsLoading(true)
    setError('')

    try {
      const taskTitles = tasks.map((t) => t.title)
      const response = await fetch('/api/ai/plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tasks: taskTitles }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to get suggestions')
      }

      const data = await response.json()
      setSuggestion(data)
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to generate suggestions'
      setError(errorMessage)
      console.error(err)
    } finally {
      setIsLoading(false)
    }
  }

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="flex items-center gap-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white px-4 py-3 rounded-lg font-medium hover:shadow-lg transition-all duration-200 active:scale-95"
      >
        <Sparkles className="w-5 h-5" />
        <span className="hidden sm:inline">AI Plan</span>
      </button>
    )
  }

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full max-h-96 overflow-y-auto">
        <div className="sticky top-0 bg-gradient-to-r from-purple-500 to-pink-500 p-4 flex items-center justify-between">
          <h2 className="text-white font-bold flex items-center gap-2">
            <Sparkles className="w-5 h-5" />
            AI Planning Assistant
          </h2>
          <button
            onClick={() => {
              setIsOpen(false)
              setSuggestion(null)
            }}
            className="text-white hover:bg-white/20 p-1 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4 text-sm">
              {error}
            </div>
          )}

          {!suggestion ? (
            <div className="space-y-4">
              <p className="text-gray-600">
                Get AI-powered suggestions to optimize your day based on your tasks.
              </p>
              <button
                onClick={handleGetSuggestions}
                disabled={isLoading || tasks.length === 0}
                className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white py-3 rounded-lg font-medium hover:shadow-lg disabled:opacity-50 transition-all duration-200"
              >
                {isLoading ? 'Generating...' : 'Get Suggestions'}
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              <div>
                <h3 className="font-semibold text-gray-900 mb-3">
                  💡 Productivity Tips
                </h3>
                <ul className="space-y-2">
                  {suggestion.suggestions.map((s, i) => (
                    <li key={i} className="flex gap-2 text-sm text-gray-700">
                      <span className="text-purple-500 font-bold">•</span>
                      <span>{s}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="font-semibold text-gray-900 mb-3">
                  📅 Suggested Order
                </h3>
                <ol className="space-y-2">
                  {suggestion.optimizedSchedule.map((task, i) => (
                    <li key={i} className="flex gap-3 text-sm">
                      <span className="bg-gradient-to-r from-purple-500 to-pink-500 text-white w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 font-medium">
                        {i + 1}
                      </span>
                      <span className="text-gray-700">{task}</span>
                    </li>
                  ))}
                </ol>
              </div>

              <button
                onClick={handleGetSuggestions}
                className="w-full border border-purple-500 text-purple-500 py-2 rounded-lg font-medium hover:bg-purple-50 transition-colors"
              >
                Regenerate
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
