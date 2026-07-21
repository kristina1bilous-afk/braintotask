import { NextRequest, NextResponse } from 'next/server'
import { getPlanningAssistance } from '@/lib/claude'

export async function POST(request: NextRequest) {
  try {
    const { tasks } = await request.json()

    if (!Array.isArray(tasks) || tasks.length === 0) {
      return NextResponse.json(
        { error: 'Tasks array is required' },
        { status: 400 }
      )
    }

    const suggestions = await getPlanningAssistance(tasks)

    return NextResponse.json(suggestions)
  } catch (error) {
    let errorMessage = 'Unknown error'
    if (error instanceof Error) {
      errorMessage = error.message
    } else if (typeof error === 'object' && error !== null) {
      errorMessage = JSON.stringify(error)
    } else {
      errorMessage = String(error)
    }
    console.error('AI planning error:', errorMessage)
    return NextResponse.json(
      { error: errorMessage },
      { status: 500 }
    )
  }
}
