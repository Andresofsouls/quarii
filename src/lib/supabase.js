import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://ueiwwvcqvsexsktwtngx.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVlaXd3dmNxdnNleHNrdHd0bmd4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzc4MzY5NzQsImV4cCI6MjA5MzQxMjk3NH0.w0cpNcuVbXA-wzwS8DoDwW4sURxlhEsb4gh4rHuNqZY'

if (!supabaseUrl) {
  throw new Error('SUPABASE_URL está vacío')
}

export const supabase = createClient(
  supabaseUrl,
  supabaseAnonKey
)