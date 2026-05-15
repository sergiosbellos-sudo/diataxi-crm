import { NextResponse } from 'next/server';
import { geminiModel } from '@/lib/ai/gemini';
import { createClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const supabase = await createClient();
    
    // Fetch upcoming follow-ups
    const { data: followUps } = await supabase
      .from('interactions')
      .select('notes, follow_up_date, clients(full_name)')
      .lte('follow_up_date', new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString()) // next 48h
      .gte('follow_up_date', new Date().toISOString())
      .order('follow_up_date', { ascending: true });

    // Fetch clients stuck in a step for a long time (stub logic)
    const { data: stuckClients } = await supabase
      .from('clients')
      .select('full_name, status, updated_at')
      .eq('status', 'interested')
      .order('updated_at', { ascending: true })
      .limit(3);

    const prompt = `
      You are a business assistant for a Civil Engineering CRM.
      Generate a short (2-3 sentences) enthusiastic daily briefing based on this data:
      
      Follow-ups for the next 48h:
      ${followUps?.map(f => `- ${f.clients?.full_name}: ${f.notes} (on ${f.follow_up_date})`).join('\n') || 'No immediate follow-ups.'}
      
      Stuck Leads:
      ${stuckClients?.map(c => `- ${c.full_name} (inactive since ${c.updated_at})`).join('\n') || 'None.'}
      
      Tone: Professional, helpful, Greek. Focus on what needs attention today.
    `;

    const result = await geminiModel.generateContent(prompt);
    const response = await result.response;
    const briefing = response.text();

    return NextResponse.json({ briefing });
  } catch (error) {
    console.error('Error in daily-briefing API:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
