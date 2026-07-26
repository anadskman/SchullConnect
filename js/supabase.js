import { createClient } from 
'https://cdn.jsdelivr.net/npm/@supabase/supabase-js/+esm';


const supabaseUrl = "https://hcfynembevxeofyhbvwi.supabase.co";

const supabaseKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhjZnluZW1iZXZ4ZW9meWhidndpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODQ5OTIwOTIsImV4cCI6MjEwMDU2ODA5Mn0.rB00FXXQ2oEgAAxRSax0-pdzfpUsUdbSwF_60_xl7Zo";


export const supabase = createClient(
    supabaseUrl,
    supabaseKey
);