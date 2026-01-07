
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://egeeetaxgvfuxrpnqrlq.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVnZWVldGF4Z3ZmdXhycG5xcmxxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTg5ODg4MDUsImV4cCI6MjA3NDU2NDgwNX0.AaDaEwFJW7j-rH-he1j3ONySIW3hqrfF7cbOH8IzEOE';

// @ts-ignore
export const supabase = createClient(supabaseUrl, supabaseAnonKey);

if (!supabaseUrl || supabaseUrl.includes('egeeetaxgvfuxrpnqrlq.supabase.co')) {
    // Already set to the specific project URL
}
