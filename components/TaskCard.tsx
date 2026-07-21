'use client'

import { Trash2, CheckCircle2, Circle, Clock } from 'lucide-react'
import type { Task } from '@/lib/supabase'

interface TaskCardProps {
  task: Task
  onToggle: (id: string, completed: boolean) => Promise<void>
  onDelete: (id: string) => Promise<void>
  isLoading?: boolean
}

export default function TaskCard({
  task,
  onToggle,
  onDelete,
  isLoading,
}: TaskCardProps) {
  const priorityColors = {
    low: 'text-green-600 bg-green-50',
    medium: 'text-yellow-600 bg-yellow-50',
    high: 'text-red-600 bg-red-50',
  }

  return (
    <div
      className={`task-card ${task.priority} ${task.completed ? 'completed' : ''} fade-in bg-white rounded-lg p-4 border border-gray-200`}
    >
      <div className="flex gap-3">
        <button
          onClick={() => onToggle(task.id!, !task.completed)}
          disabled={isLoading}
          className="flex-shrink-0 mt-1 transition-colors"
        >
          {task.completed ? (
            <CheckCircle2 className="w-6 h-6 text-green-500" />
          ) : (
            <Circle className="w-6 h-6 text-gray-300 hover:text-gray-400" />
          )}
        </button>

        <div className="flex-1 min-w-0">
          <div className="flex items-start gap-2 flex-wrap">
            <h3
              className={`text-base font-medium ${
                task.completed
                  ? 'line-through text-gray-500'
                  : 'text-gray-900'
              }`}
            >
              {task.title}
            </h3>
            <span
              className={`text-xs font-medium px-2 py-1 rounded-full whitespace-nowrap ${
                priorityColors[task.priority]
              }`}
            >
              {task.priority}
            </span>
          </div>

          <div className="flex flex-wrap gap-4 mt-2 text-sm text-gray-500">
            {task.estimated_duration_minutes && (
              <div className="flex items-center gap-1">
                <Clock className="w-4 h-4" />
                {task.estimated_duration_minutes} min
              </div>
            )}
            {task.time && (
              <div>⏰ {task.time}</div>
            )}
            {task.deadline && (
              <div>📅 {new Date(task.deadline).toLocaleDateString()}</div>
            )}
          </div>

          {task.description && (
            <p className="text-sm text-gray-600 mt-2">{task.description}</p>
          )}
        </div>

        <button
          onClick={() => onDelete(task.id!)}
          disabled={isLoading}
          className="flex-shrink-0 text-gray-400 hover:text-red-500 transition-colors p-2"
        >
          <Trash2 className="w-5 h-5" />
        </button>
      </div>
    </div>
  )
}
