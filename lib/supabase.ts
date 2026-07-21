import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

export interface Task {
  id?: string
  title: string
  description?: string
  time?: string
  completed: boolean
  priority: 'low' | 'medium' | 'high'
  estimated_duration_minutes?: number
  deadline?: string
  created_at?: string
}
