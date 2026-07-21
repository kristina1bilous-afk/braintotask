'use client'

import { useState } from 'react'
import { format } from 'date-fns'
import { Trash2, CheckCircle2, Circle, Pencil } from 'lucide-react'
import EditTaskModal from './EditTaskModal'
import type { Task } from '@/lib/supabase'

interface TodayScreenProps {
  tasks: Task[]
  onToggle: (id: string, completed: boolean) => Promise<void>
  onDelete: (id: string) => Promise<void>
  onUpdate: (id: string, updates: Partial<Task>) => Promise<void>
  isLoading?: boolean
}

const priorityBadgeColors = {
  low: 'text-green-600 bg-green-50',
  medium: 'text-yellow-600 bg-yellow-50',
  high: 'text-red-600 bg-red-50',
}

export default function TodayScreen({
  tasks,
  onToggle,
  onDelete,
  onUpdate,
  isLoading,
}: TodayScreenProps) {
  const [editingTask, setEditingTask] = useState<Task | null>(null)
  const completedCount = tasks.filter((t) => t.completed).length
  const totalCount = tasks.length

  const handleSaveEdit = async (updates: Partial<Task>) => {
    if (editingTask?.id) {
      await onUpdate(editingTask.id, updates)
      setEditingTask(null)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 pb-24 md:pb-8">
      <div className="max-w-2xl mx-auto px-4 py-6 md:py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-[#0f3a66] mb-2">
            Today
          </h1>
          <p className="text-slate-600">
            {format(new Date(), 'EEEE, MMMM d, yyyy')}
          </p>
        </div>

        {/* Progress */}
        {totalCount > 0 && (
          <div className="mb-6 bg-white rounded-xl p-4 border border-slate-200">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-medium text-[#0f3a66]">
                Progress
              </span>
              <span className="text-sm font-semibold text-[#0f3a66]">
                {completedCount}/{totalCount}
              </span>
            </div>
            <div className="w-full h-3 bg-slate-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#0f3a66] to-[#164b85] transition-all duration-300"
                style={{
                  width: `${totalCount > 0 ? (completedCount / totalCount) * 100 : 0}%`,
                }}
              />
            </div>
          </div>
        )}

        {/* Empty state */}
        {totalCount === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl border-2 border-dashed border-slate-200">
            <p className="text-slate-500 text-lg mb-2">Your day is clear</p>
            <p className="text-slate-400">
              Go to Capture and create a plan to get started
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {/* Incomplete tasks */}
            {tasks
              .filter((t) => !t.completed)
              .map((task) => (
                <div
                  key={task.id}
                  className="bg-white rounded-xl border border-slate-200 hover:border-slate-300 p-4 md:p-5 transition-all"
                >
                  <div className="flex gap-3">
                    <button
                      onClick={() => onToggle(task.id!, true)}
                      disabled={isLoading}
                      className="flex-shrink-0 mt-1 transition-colors hover:scale-110"
                    >
                      <Circle className="w-6 h-6 text-slate-300 hover:text-[#0f3a66]" />
                    </button>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start gap-2 mb-2">
                        <h3 className="text-base md:text-lg font-semibold text-[#0f3a66]">
                          {task.title}
                        </h3>
                        <span
                          className={`text-xs font-medium px-3 py-1 rounded-full whitespace-nowrap ${
                            priorityBadgeColors[task.priority]
                          }`}
                        >
                          {task.priority}
                        </span>
                      </div>

                      <div className="flex flex-wrap gap-3 text-sm text-slate-600 mb-2">
                        {task.estimated_duration_minutes && (
                          <div>⏱️ {task.estimated_duration_minutes} min</div>
                        )}
                        {task.deadline && (
                          <div>📅 {new Date(task.deadline).toLocaleDateString()}</div>
                        )}
                      </div>

                      {task.description && (
                        <p className="text-sm text-slate-600">{task.description}</p>
                      )}
                    </div>

                    <button
                      onClick={() => setEditingTask(task)}
                      disabled={isLoading}
                      className="flex-shrink-0 text-slate-400 hover:text-[#0f3a66] transition-colors p-2"
                      title="Edit task"
                    >
                      <Pencil className="w-5 h-5" />
                    </button>
                    <button
                      onClick={() => onDelete(task.id!)}
                      disabled={isLoading}
                      className="flex-shrink-0 text-slate-400 hover:text-red-500 transition-colors p-2"
                      title="Delete task"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              ))}

            {/* Completed tasks */}
            {tasks.some((t) => t.completed) && (
              <div className="mt-8">
                <h3 className="text-sm font-semibold text-slate-500 mb-3 px-1">
                  Completed ({completedCount})
                </h3>
                <div className="space-y-2">
                  {tasks
                    .filter((t) => t.completed)
                    .map((task) => (
                      <div
                        key={task.id}
                        className="bg-white rounded-lg border border-slate-200 p-3 md:p-4 opacity-60 transition-all"
                      >
                        <div className="flex gap-3">
                          <button
                            onClick={() => onToggle(task.id!, false)}
                            disabled={isLoading}
                            className="flex-shrink-0 mt-1 transition-colors"
                          >
                            <CheckCircle2 className="w-6 h-6 text-green-500" />
                          </button>

                          <div className="flex-1 min-w-0">
                            <h3 className="text-base font-medium text-slate-500 line-through">
                              {task.title}
                            </h3>
                          </div>

                          <button
                            onClick={() => setEditingTask(task)}
                            disabled={isLoading}
                            className="flex-shrink-0 text-slate-400 hover:text-[#0f3a66] transition-colors p-2"
                            title="Edit task"
                          >
                            <Pencil className="w-5 h-5" />
                          </button>
                          <button
                            onClick={() => onDelete(task.id!)}
                            disabled={isLoading}
                            className="flex-shrink-0 text-slate-400 hover:text-red-500 transition-colors p-2"
                            title="Delete task"
                          >
                            <Trash2 className="w-5 h-5" />
                          </button>
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Edit modal */}
      {editingTask && (
        <EditTaskModal
          task={editingTask}
          isOpen={true}
          onClose={() => setEditingTask(null)}
          onSave={handleSaveEdit}
          isLoading={isLoading}
        />
      )}
    </div>
  )
}
