'use client'

import { useState } from 'react'
import { Trash2, Pencil } from 'lucide-react'
import EditTaskModal from './EditTaskModal'
import type { Task } from '@/lib/supabase'

interface InboxScreenProps {
  tasks: Task[]
  onApprove: (id: string) => Promise<void>
  onDelete: (id: string) => Promise<void>
  onUpdate: (id: string, updates: Partial<Task>) => Promise<void>
  isLoading?: boolean
}

const priorityColors = {
  low: 'bg-green-50 border-green-200 text-green-700',
  medium: 'bg-yellow-50 border-yellow-200 text-yellow-700',
  high: 'bg-red-50 border-red-200 text-red-700',
}

const priorityBadgeColors = {
  low: 'text-green-600 bg-green-50',
  medium: 'text-yellow-600 bg-yellow-50',
  high: 'text-red-600 bg-red-50',
}

export default function InboxScreen({
  tasks,
  onApprove,
  onDelete,
  onUpdate,
  isLoading,
}: InboxScreenProps) {
  const [editingTask, setEditingTask] = useState<Task | null>(null)
  const pendingTasks = tasks.filter((t) => !t.completed)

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
            Inbox
          </h1>
          <p className="text-slate-600">
            Review AI-generated tasks before adding to your day
          </p>
        </div>

        {/* Empty state */}
        {pendingTasks.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl border-2 border-dashed border-slate-200">
            <p className="text-slate-500 text-lg mb-2">No tasks generated yet</p>
            <p className="text-slate-400">
              Go to Capture and create a plan to get started
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {pendingTasks.map((task) => (
              <div
                key={task.id}
                className={`bg-white rounded-xl border-l-4 p-4 md:p-5 transition-all border border-slate-200 ${
                  priorityColors[task.priority]
                }`}
              >
                <div className="flex gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start gap-2 mb-2">
                      <h3 className="text-base md:text-lg font-semibold text-[#0f3a66] flex-1">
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

                    {/* Task metadata */}
                    <div className="flex flex-wrap gap-3 text-sm text-slate-600 mb-3">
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

                  {/* Buttons */}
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
        )}
      </div>
    </div>
  )
}
