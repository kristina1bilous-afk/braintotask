import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'
import { extractTasksFromBrainDump } from '@/lib/claude'

export async function POST(request: NextRequest) {
  try {
    const { brainDump, language = 'en', model = 'haiku' } = await request.json()

    if (!brainDump || !brainDump.trim()) {
      return NextResponse.json(
        { error: 'Brain dump cannot be empty' },
        { status: 400 }
      )
    }

    let extractedTasks
    try {
      extractedTasks = await extractTasksFromBrainDump(brainDump, language, model)
    } catch (claudeError) {
      console.error('Claude API error:', claudeError)
      return NextResponse.json(
        { error: 'Failed to generate plan. Check your Anthropic API key.' },
        { status: 500 }
      )
    }

    if (!extractedTasks || extractedTasks.length === 0) {
      return NextResponse.json(
        { error: 'No tasks could be extracted from your input' },
        { status: 400 }
      )
    }

    const tasksToInsert = extractedTasks.map((task) => ({
      title: task.title,
      description: task.description || null,
      priority: task.priority || 'medium',
      estimated_duration_minutes: task.estimated_duration_minutes || null,
      deadline: task.deadline || null,
      completed: false,
    }))

    const { data, error } = await supabase
      .from('tasks')
      .insert(tasksToInsert)
      .select()

    if (error) {
      console.error('Supabase insert error:', error)
      throw error
    }

    return NextResponse.json(data)
  } catch (error) {
    let errorMessage = 'Unknown error'
    if (error instanceof Error) {
      errorMessage = error.message
    } else if (typeof error === 'object' && error !== null) {
      errorMessage = JSON.stringify(error)
    } else {
      errorMessage = String(error)
    }
    console.error('Brain dump error:', errorMessage)
    return NextResponse.json(
      { error: `${errorMessage}` },
      { status: 500 }
    )
  }
}
