// Seeds the users table with dummy records for local development / demos.
// Safe to re-run: rows are upserted by their fixed ids (dummy-1 .. dummy-15).
//
//   node scripts/seed-dummy-users.mjs
import 'dotenv/config'
import { createClient } from '@supabase/supabase-js'
import WebSocket from 'ws'

const { SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY } = process.env

if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
  console.error('Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in server/.env first.')
  process.exit(1)
}

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false },
  // Same ws transport as src/lib/supabaseClient.ts: lets this run on Node 18-21.
  realtime: { transport: WebSocket },
})

const FIRST_NAMES = [
  'Emily', 'Liam', 'Olivia', 'Noah', 'Ava', 'Ethan', 'Sophia', 'Mason',
  'Isabella', 'Lucas', 'Mia', 'Aiden', 'Amelia', 'Jackson', 'Harper',
]
const LAST_NAMES = [
  'Smith', 'Johnson', 'Brown', 'Davis', 'Miller', 'Wilson', 'Moore', 'Taylor',
  'Anderson', 'Thomas', 'Jackson', 'White', 'Harris', 'Martin', 'Thompson',
]
const GENDERS = ['male', 'female']

const users = FIRST_NAMES.map((firstName, i) => {
  const lastName = LAST_NAMES[i]
  const username = `${firstName.toLowerCase()}${lastName.toLowerCase().slice(0, 3)}${i + 1}`
  const createdAt = new Date(Date.UTC(2026, 0, 1 + i)).toISOString()
  return {
    id: `dummy-${i + 1}`,
    firstName,
    lastName,
    email: `${username}@example.com`,
    phone: `+1-555-01${String(10 + i).padStart(2, '0')}`,
    username,
    age: 21 + ((i * 7) % 40),
    gender: GENDERS[i % GENDERS.length],
    image: null,
    document: null,
    created_at: createdAt,
  }
})

const { error } = await supabase.from('users').upsert(users, { onConflict: 'id' })
if (error) {
  console.error(`Seeding users failed: ${error.message}`)
  process.exit(1)
}

console.log(`Seeded ${users.length} dummy user(s).`)
