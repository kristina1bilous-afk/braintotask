'use client'

import { useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import type { Task } from '@/lib/supabase'

interface CalendarScreenProps {
  tasks: Task[]
}

export default function CalendarScreen({ tasks }: CalendarScreenProps) {
  const [currentDate, setCurrentDate] = useState(new Date())

  const getDaysInMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate()
  }

  const getFirstDayOfMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth(), 1).getDay()
  }

  const getTasksForDate = (day: number) => {
    return tasks.filter((task) => {
      if (!task.deadline) return false
      const taskDate = new Date(task.deadline)
      return (
        taskDate.getDate() === day &&
        taskDate.getMonth() === currentDate.getMonth() &&
        taskDate.getFullYear() === currentDate.getFullYear()
      )
    })
  }

  const getDaysArray = () => {
    const daysInMonth = getDaysInMonth(currentDate)
    const firstDay = getFirstDayOfMonth(currentDate)
    const days = []

    // Empty cells for days before month starts
    for (let i = 0; i < firstDay; i++) {
      days.push(null)
    }

    // Days of month
    for (let i = 1; i <= daysInMonth; i++) {
      days.push(i)
    }

    return days
  }

  const previousMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1))
  }

  const nextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1))
  }

  const isToday = (day: number | null) => {
    if (!day) return false
    const today = new Date()
    return (
      day === today.getDate() &&
      currentDate.getMonth() === today.getMonth() &&
      currentDate.getFullYear() === today.getFullYear()
    )
  }

  const days = getDaysArray()
  const monthName = currentDate.toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  })

  // Get upcoming tasks (sorted by deadline)
  const upcomingTasks = tasks
    .filter((t) => t.deadline && !t.completed)
    .sort((a, b) => new Date(a.deadline!).getTime() - new Date(b.deadline!).getTime())
    .slice(0, 5)

  const priorityColors = {
    low: 'bg-green-100 text-green-700',
    medium: 'bg-yellow-100 text-yellow-700',
    high: 'bg-red-100 text-red-700',
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 pb-24 md:pb-8">
      <div className="max-w-6xl mx-auto px-4 py-6 md:py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-[#0f3a66] mb-2">
            Calendar
          </h1>
          <p className="text-slate-600">View your tasks across the month</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Calendar */}
          <div className="md:col-span-2 bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
            {/* Month navigation */}
            <div className="flex items-center justify-between mb-6">
              <button
                onClick={previousMonth}
                className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
                title="Previous month"
              >
                <ChevronLeft className="w-5 h-5 text-[#0f3a66]" />
              </button>
              <h2 className="text-xl font-bold text-[#0f3a66]">{monthName}</h2>
              <button
                onClick={nextMonth}
                className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
                title="Next month"
              >
                <ChevronRight className="w-5 h-5 text-[#0f3a66]" />
              </button>
            </div>

            {/* Weekday headers */}
            <div className="grid grid-cols-7 gap-2 mb-4">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
                <div
                  key={day}
                  className="text-center font-semibold text-[#0f3a66] text-sm py-2"
                >
                  {day}
                </div>
              ))}
            </div>

            {/* Calendar grid */}
            <div className="grid grid-cols-7 gap-2">
              {days.map((day, index) => {
                const dayTasks = day ? getTasksForDate(day) : []
                const today = isToday(day)

                return (
                  <div
                    key={index}
                    className={`aspect-square p-2 rounded-lg border-2 transition-all ${
                      day === null
                        ? 'bg-slate-50 border-transparent'
                        : today
                          ? 'bg-[#f0f4f8] border-[#0f3a66]'
                          : dayTasks.length > 0
                            ? 'bg-[#f0f4f8] border-[#7a8a9a] hover:border-[#0f3a66]'
                            : 'bg-white border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    {day && (
                      <div className="flex flex-col h-full">
                        <div
                          className={`text-sm font-semibold mb-1 ${
                            today
                              ? 'text-[#0f3a66]'
                              : 'text-slate-700'
                          }`}
                        >
                          {day}
                        </div>
                        {dayTasks.length > 0 && (
                          <div className="flex-1 overflow-hidden">
                            <div className="space-y-1">
                              {dayTasks.slice(0, 2).map((task) => (
                                <div
                                  key={task.id}
                                  className={`text-xs px-1.5 py-0.5 rounded truncate ${
                                    priorityColors[task.priority]
                                  }`}
                                >
                                  {task.title}
                                </div>
                              ))}
                              {dayTasks.length > 2 && (
                                <div className="text-xs text-gray-500 px-1.5">
                                  +{dayTasks.length - 2} more
                                </div>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          </div>

          {/* Upcoming events sidebar */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
            <h3 className="text-lg font-bold text-[#0f3a66] mb-4">Upcoming Events</h3>

            {upcomingTasks.length === 0 ? (
              <p className="text-slate-500 text-sm">No upcoming events</p>
            ) : (
              <div className="space-y-3">
                {upcomingTasks.map((task) => {
                  const deadline = new Date(task.deadline!)
                  const today = new Date()
                  const daysUntil = Math.ceil(
                    (deadline.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
                  )

                  return (
                    <div
                      key={task.id}
                      className={`p-3 rounded-lg border-l-4 ${
                        task.priority === 'high'
                          ? 'bg-red-50 border-l-red-500'
                          : task.priority === 'medium'
                            ? 'bg-yellow-50 border-l-yellow-500'
                            : 'bg-[#f0f4f8] border-l-[#0f3a66]'
                      }`}
                    >
                      <h4 className="font-semibold text-[#0f3a66] text-sm mb-1">
                        {task.title}
                      </h4>
                      <p className="text-xs text-slate-600 mb-2">{task.description}</p>
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-medium text-slate-500">
                          {deadline.toLocaleDateString()}
                        </span>
                        <span
                          className={`text-xs font-bold px-2 py-1 rounded ${
                            daysUntil <= 1
                              ? 'bg-red-200 text-red-700'
                              : daysUntil <= 3
                                ? 'bg-yellow-200 text-yellow-700'
                                : 'bg-blue-200 text-blue-700'
                          }`}
                        >
                          {daysUntil <= 0 ? 'Today' : daysUntil === 1 ? 'Tomorrow' : `${daysUntil}d`}
                        </span>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
