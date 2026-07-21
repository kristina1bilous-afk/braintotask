'use client'

import { useState, useRef, useEffect } from 'react'
import { Zap, Mic, MicOff } from 'lucide-react'

interface CaptureScreenProps {
  onSubmit: (brainDump: string) => Promise<void>
  isLoading?: boolean
}

export default function CaptureScreen({
  onSubmit,
  isLoading,
}: CaptureScreenProps) {
  const [brainDump, setBrainDump] = useState('')
  const [error, setError] = useState('')
  const [isProcessing, setIsProcessing] = useState(false)
  const [isListening, setIsListening] = useState(false)
  const [selectedModel, setSelectedModel] = useState<'haiku' | 'sonnet' | 'opus'>('haiku')
  const [showModelMenu, setShowModelMenu] = useState(false)
  const recognitionRef = useRef<any>(null)

  const models = [
    { id: 'haiku', name: 'Haiku', description: 'Fast' },
    { id: 'sonnet', name: 'Sonnet', description: 'Balanced' },
    { id: 'opus', name: 'Opus', description: 'Advanced' },
  ]

  const currentModel = models.find((m) => m.id === selectedModel)

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const SpeechRecognition = window.webkitSpeechRecognition || window.SpeechRecognition
      if (SpeechRecognition) {
        recognitionRef.current = new SpeechRecognition()
        recognitionRef.current.continuous = true
        recognitionRef.current.interimResults = true
        recognitionRef.current.lang = 'en-US'

        recognitionRef.current.onresult = (event: any) => {
          let transcript = ''
          for (let i = event.resultIndex; i < event.results.length; i++) {
            const transcriptSegment = event.results[i][0].transcript
            transcript += transcriptSegment
          }
          setBrainDump((prev) => prev + (prev && transcript ? ' ' : '') + transcript)
        }

        recognitionRef.current.onerror = () => {
          setIsListening(false)
        }

        recognitionRef.current.onend = () => {
          setIsListening(false)
        }
      }
    }
  }, [])

  const toggleMicrophone = () => {
    if (!recognitionRef.current) return

    if (isListening) {
      recognitionRef.current.stop()
      setIsListening(false)
    } else {
      recognitionRef.current.start()
      setIsListening(true)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!brainDump.trim()) return

    setIsProcessing(true)
    setError('')

    try {
      const response = await fetch('/api/brain-dump', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ brainDump: brainDump.trim(), model: selectedModel }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to process brain dump')
      }

      await onSubmit(brainDump.trim())
      setBrainDump('')
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : 'Failed to generate plan. Please try again.'
      setError(errorMessage)
    } finally {
      setIsProcessing(false)
    }
  }

  const charCount = brainDump.length

  return (
    <div className="flex flex-col h-full bg-gradient-to-br from-slate-50 to-slate-100 min-h-screen pb-20 md:pb-8">
      <div className="max-w-2xl mx-auto w-full px-4 py-8 md:py-12 flex-1 flex flex-col">
        {/* Header */}
        <div className="mb-8 md:mb-12">
          <h1 className="text-4xl md:text-5xl font-bold text-[#0f3a66] mb-2">
            What's on your mind?
          </h1>
          <p className="text-slate-600 text-lg">
            Capture everything. We'll turn it into a plan.
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="flex-1 flex flex-col">
          <div className="flex-1 flex flex-col relative">
            <textarea
              placeholder="I need to book a dentist appointment, finish the quarterly report by Friday, buy dog food, call my mom, and prepare slides for Monday's meeting"
              value={brainDump}
              onChange={(e) => setBrainDump(e.target.value)}
              className="flex-1 px-6 py-6 border-2 border-slate-300 rounded-2xl focus:ring-2 focus:ring-[#0f3a66] focus:border-transparent resize-none text-lg placeholder:text-slate-400 font-normal pr-20"
              autoFocus
            />
            <button
              type="button"
              onClick={toggleMicrophone}
              disabled={isProcessing || isLoading}
              className={`absolute bottom-4 right-4 p-3 rounded-full transition-all ${
                isListening
                  ? 'bg-red-500 text-white shadow-lg scale-110'
                  : 'bg-[#0f3a66] text-white hover:bg-[#164b85]'
              } disabled:opacity-50`}
              title={isListening ? 'Stop recording' : 'Start recording'}
            >
              {isListening ? (
                <Mic className="w-5 h-5 animate-pulse" />
              ) : (
                <Mic className="w-5 h-5" />
              )}
            </button>
          </div>

          {/* Character count and model selector */}
          <div className="mt-3 flex items-center justify-between">
            <div className="text-sm text-slate-500">{charCount} characters</div>
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowModelMenu(!showModelMenu)}
                className="text-xs px-2 py-1 rounded border border-slate-300 bg-white text-slate-700 hover:border-[#0f3a66] hover:text-[#0f3a66] transition-colors"
              >
                Model: {currentModel?.name}
              </button>
              {showModelMenu && (
                <div className="absolute right-0 top-full mt-2 bg-white border border-slate-200 rounded-lg shadow-lg z-10 min-w-max">
                  {models.map((model) => (
                    <button
                      key={model.id}
                      type="button"
                      onClick={() => {
                        setSelectedModel(model.id as 'haiku' | 'sonnet' | 'opus')
                        setShowModelMenu(false)
                      }}
                      className={`block w-full text-left px-4 py-2 text-sm transition-colors ${
                        selectedModel === model.id
                          ? 'bg-[#f0f4f8] text-[#0f3a66] font-semibold'
                          : 'text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {model.name} ({model.description})
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Error message */}
          {error && (
            <div className="mt-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
              {error}
            </div>
          )}

          {/* Submit button */}
          <button
            type="submit"
            disabled={isProcessing || isLoading || !brainDump.trim()}
            className="mt-6 w-full bg-gradient-to-r from-[#0f3a66] to-[#164b85] text-white py-4 rounded-xl font-semibold text-lg hover:shadow-lg hover:scale-105 disabled:opacity-50 disabled:hover:scale-100 transition-all duration-200 flex items-center justify-center gap-2"
          >
            {isProcessing || isLoading ? (
              <>
                <Zap className="w-5 h-5 animate-spin" />
                Creating your plan...
              </>
            ) : (
              <>
                <Zap className="w-5 h-5" />
                Create My Plan
              </>
            )}
          </button>

          {/* Helper text */}
          <p className="mt-6 text-center text-sm text-slate-600">
            Just dump all your thoughts. AI will organize them into actionable tasks.
          </p>
        </form>
      </div>
    </div>
  )
}
