import { createClient } from '@supabase/supabase-js'

const SUPABASE_URL = 'https://mobbtkawnsqmgbpssqjx.supabase.co'
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1vYmJ0a2F3bnNxbWdicHNzcWp4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzMzMjU0MTksImV4cCI6MjA4ODkwMTQxOX0._iX0M_dyp9Kzz0cQlAXWjhp5SGHKK6_1SvTzyBVWX-Q'

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY)
