import { createClient } from '@supabase/supabase-js';

// Reemplaza estas comillas con las claves reales de tu panel de Supabase
const SUPABASE_URL = 'https://rglerrxlvqaadlykkbqs.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJnbGVycnhsdnFhYWRseWtrYnFzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTIwMDI1OTMsImV4cCI6MjEwNzU3ODU5M30.erqUt-M-369YskqCxaobwugXZxFvf6f-jM8iqmp1lww';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);