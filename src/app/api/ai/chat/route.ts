import { NextResponse } from 'next/server';
import { chatAssistant } from '@/lib/ai/gemini';
import { createClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  try {
    const { query } = await request.json();

    if (!query) {
      return NextResponse.json({ error: 'Missing query' }, { status: 400 });
    }

    // Fetch some basic context to help the AI
    const supabase = await createClient();
    
    // Get stats
    const { count: clientCount } = await supabase.from('clients').select('*', { count: 'exact', head: true });
    const { count: anakainizwCount } = await supabase.from('clients').select('*', { count: 'exact', head: true }).eq('client_type', 'anakainizw_2026');
    
    // Get recent clients
    const { data: recentClients } = await supabase.from('clients').select('full_name, status, client_type').order('created_at', { ascending: false }).limit(5);

    const context = `
      Current CRM Statistics:
      - Total Clients: ${clientCount || 0}
      - Anakainizw 2026 Clients: ${anakainizwCount || 0}
      
      Recent Clients:
      ${recentClients?.map(c => `- ${c.full_name} (${c.client_type}, status: ${c.status})`).join('\n') || 'None'}
    `;

    const answer = await chatAssistant(query, context);

    return NextResponse.json({ answer });
  } catch (error) {
    console.error('Error in chat API:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
