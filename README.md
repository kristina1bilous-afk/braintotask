# AI Day Planner MVP

A mobile-first AI-powered day planning application built with Next.js, Supabase, and Claude API.

## Features

- ✨ **AI Planning Assistant** - Get intelligent suggestions to optimize your daily schedule
- 📝 **Task Management** - Create, complete, and delete tasks with priority levels
- 🎯 **Priority Levels** - Organize tasks by low, medium, and high priority
- ⏰ **Time Scheduling** - Set specific times for your tasks
- 📱 **Mobile First** - Responsive design optimized for all devices
- 🎨 **Beautiful UI** - Modern gradient interface with smooth animations

## Tech Stack

- **Frontend**: Next.js 14, React, TailwindCSS
- **Database**: Supabase (PostgreSQL)
- **AI**: Claude API (Anthropic)
- **Icons**: Lucide React
- **Date**: date-fns

## Setup Instructions

### 1. Clone the Repository

```bash
git clone <repo-url>
cd ai-day-planner
npm install
```

### 2. Set Up Supabase

1. Go to [supabase.com](https://supabase.com) and create a new project
2. In your Supabase project, go to SQL Editor and run:

```sql
-- Create tasks table
CREATE TABLE tasks (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  time VARCHAR(5),
  completed BOOLEAN DEFAULT FALSE,
  priority VARCHAR(10) DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create index for faster queries
CREATE INDEX tasks_created_at_idx ON tasks(created_at DESC);

-- Enable RLS (Row Level Security) - Optional for MVP
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;

-- Allow anonymous access for MVP (remove in production)
CREATE POLICY "Allow all access to tasks" ON tasks
  FOR ALL USING (true)
  WITH CHECK (true);
```

3. Get your credentials:
   - Go to Settings → API
   - Copy `Project URL` and `anon key`

### 3. Set Up Claude API

1. Go to [console.anthropic.com](https://console.anthropic.com)
2. Create an API key from the Settings page

### 4. Configure Environment Variables

Create a `.env.local` file:

```bash
cp .env.local.example .env.local
```

Update with your values:

```
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key_here
ANTHROPIC_API_KEY=sk-ant-xxxxxxxxxxxxx
```

### 5. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
ai-day-planner/
├── app/
│   ├── api/
│   │   ├── tasks/              # Task CRUD endpoints
│   │   │   ├── route.ts        # GET/POST tasks
│   │   │   └── [id]/route.ts   # PATCH/DELETE specific task
│   │   └── ai/
│   │       └── plan/route.ts   # AI planning suggestions
│   ├── layout.tsx              # Root layout
│   ├── page.tsx                # Main page
│   └── globals.css             # Global styles
├── components/
│   ├── TaskForm.tsx            # Add task form/FAB
│   ├── TaskCard.tsx            # Individual task component
│   └── AIAssistant.tsx         # AI suggestions modal
├── lib/
│   ├── supabase.ts             # Supabase client
│   └── claude.ts               # Claude API integration
└── public/                      # Static assets
```

## How to Use

1. **Add a Task**: Click the "+" button to add a new task
2. **Set Priority**: Choose low, medium, or high priority
3. **Add Time**: Optionally set a specific time for the task
4. **Complete Task**: Click the circle icon to mark as complete
5. **Get AI Suggestions**: Click "AI Plan" to get optimization tips
6. **Delete Task**: Click the trash icon to remove a task

## API Endpoints

- `POST /api/tasks` - Create a task
- `GET /api/tasks` - Get all tasks
- `PATCH /api/tasks/[id]` - Update a task
- `DELETE /api/tasks/[id]` - Delete a task
- `POST /api/ai/plan` - Get AI planning suggestions

## Mobile Optimization

The app is fully responsive:

- **Mobile**: Bottom sheet for forms, full-screen touch targets, optimized spacing
- **Tablet & Desktop**: Sidebar layouts, keyboard shortcuts ready
- **Dark Mode**: Automatically adapts to system preferences (can be enhanced)

## Future Enhancements

- User authentication with Supabase Auth
- Task categories and tags
- Daily recurrence and habits
- Time tracking
- Notifications
- Dark mode toggle
- Export to calendar
- Collaborative planning

## Deployment

### Vercel (Recommended)

```bash
vercel
```

### Docker

```bash
docker build -t ai-day-planner .
docker run -p 3000:3000 ai-day-planner
```

## Environment Variables Reference

| Variable | Required | Description |
|----------|----------|-------------|
| `NEXT_PUBLIC_SUPABASE_URL` | Yes | Your Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Yes | Supabase public anonymous key |
| `ANTHROPIC_API_KEY` | Yes | Your Anthropic API key |

## Troubleshooting

### "Failed to load tasks"
- Check Supabase credentials in `.env.local`
- Ensure the `tasks` table exists
- Verify RLS policies allow access

### "Failed to generate suggestions"
- Verify Claude API key is valid
- Check API quota/credits in Anthropic console
- Ensure at least one task exists

### CORS Issues
- If developing with Supabase locally, enable CORS in settings
- Use Supabase's built-in CORS headers

## License

MIT
