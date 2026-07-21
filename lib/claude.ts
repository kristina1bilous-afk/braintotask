import Anthropic from '@anthropic-ai/sdk'

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
})

export interface ExtractedTask {
  title: string
  priority: 'low' | 'medium' | 'high'
  estimated_duration_minutes?: number
  deadline?: string
  description?: string
}

export interface AIPlanningSuggestion {
  suggestions: string[]
  optimizedSchedule: string[]
}

export async function getPlanningAssistance(tasks: string[]): Promise<AIPlanningSuggestion> {
  const message = await client.messages.create({
    model: 'claude-opus-4-8',
    max_tokens: 1024,
    messages: [
      {
        role: 'user',
        content: `You are an AI day planning assistant. Given the following tasks for today, provide 3-4 suggestions to optimize productivity and a recommended schedule order.

Tasks for today:
${tasks.map((t, i) => `${i + 1}. ${t}`).join('\n')}

Please respond in JSON format with:
{
  "suggestions": ["suggestion1", "suggestion2", "suggestion3"],
  "optimizedSchedule": ["task_order_1", "task_order_2", "task_order_3"]
}`,
      },
    ],
  })

  const content = message.content[0]
  if (content.type !== 'text') {
    throw new Error('Unexpected response type from Claude')
  }

  const jsonMatch = content.text.match(/\{[\s\S]*\}/)
  if (!jsonMatch) {
    throw new Error('No JSON found in response')
  }

  return JSON.parse(jsonMatch[0])
}

export async function generateTaskDescription(title: string): Promise<string> {
  const message = await client.messages.create({
    model: 'claude-3-5-sonnet-20241022',
    max_tokens: 256,
    messages: [
      {
        role: 'user',
        content: `Generate a brief, actionable description for this task: "${title}". Keep it under 1-2 sentences.`,
      },
    ],
  })

  const content = message.content[0]
  if (content.type !== 'text') {
    throw new Error('Unexpected response type from Claude')
  }

  return content.text
}

export async function extractTasksFromBrainDump(
  brainDump: string,
  language: string = 'en',
  modelType: string = 'haiku'
): Promise<ExtractedTask[]> {
  const languagePrompt = {
    en: 'English',
    uk: 'Ukrainian',
    pl: 'Polish',
  }[language] || 'English'

  const modelMap = {
    haiku: 'claude-haiku-4-5-20251001',
    sonnet: 'claude-sonnet-5',
    opus: 'claude-opus-4-8',
  }

  const model = modelMap[modelType as keyof typeof modelMap] || 'claude-haiku-4-5-20251001'

  try {
    const message = await client.messages.create({
      model,
      max_tokens: 2048,
      messages: [
        {
          role: 'user',
          content: `You are an AI task planning assistant. Extract actionable tasks from the following brain dump.
The user's input is in ${languagePrompt} and you should respond in ${languagePrompt}.

Brain dump:
${brainDump}

Extract tasks and return a JSON array with this structure:
[
  {
    "title": "Task title",
    "priority": "low|medium|high",
    "estimated_duration_minutes": number or null,
    "deadline": "YYYY-MM-DD" or null,
    "description": "Brief description" or null
  }
]

Guidelines:
- Extract 3-8 tasks from the brain dump
- Prioritize based on urgency and importance
- Estimate duration in minutes where possible
- Set deadline if mentioned or implied
- Remove conversational filler, only extract actionable items
- Respond ONLY with valid JSON array, no other text`,
        },
      ],
    })

    const content = message.content[0]
    if (content.type !== 'text') {
      throw new Error('Unexpected response type from Claude')
    }

    const jsonMatch = content.text.match(/\[[\s\S]*\]/)
    if (!jsonMatch) {
      console.error('Claude response:', content.text)
      throw new Error('No JSON array found in response')
    }

    const parsed = JSON.parse(jsonMatch[0])

    if (!Array.isArray(parsed)) {
      throw new Error('Response is not an array')
    }

    return parsed
  } catch (error) {
    console.error('Extract tasks error:', error)
    throw error
  }
}
