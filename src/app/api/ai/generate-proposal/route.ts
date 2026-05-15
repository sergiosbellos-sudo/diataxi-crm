import { NextResponse } from 'next/server';
import { geminiModel } from '@/lib/ai/gemini';
import { createClient } from '@/lib/supabase/server';

export async function POST(request: Request) {
  try {
    const { clientId, type } = await request.json();

    if (!clientId) {
      return NextResponse.json({ error: 'Missing clientId' }, { status: 400 });
    }

    // Fetch client data and context
    const supabase = createClient();
    const { data: client } = await supabase.from('clients').select('*').eq('id', clientId).single();
    const { data: interactions } = await supabase.from('interactions').select('*').eq('client_id', clientId).order('interaction_date', { ascending: false }).limit(3);

    if (!client) {
      return NextResponse.json({ error: 'Client not found' }, { status: 404 });
    }

    const context = `
      Client: ${client.full_name}
      Type: ${client.client_type}
      Address: ${client.property_address || 'N/A'}
      Area: ${client.property_area || 'N/A'}
      Recent Interactions:
      ${interactions?.map(i => `- ${i.interaction_type}: ${i.notes}`).join('\n') || 'None'}
    `;

    const prompt = type === 'email' 
      ? `Write a professional email draft to the client ${client.full_name} regarding their engineering project. 
         Based on the context, ask for any missing documents or confirm the next steps. 
         Keep it professional, concise, and in Greek.`
      : `Generate a brief project proposal/quote draft for ${client.full_name}. 
         Include sections for description, estimated costs (placeholder numbers), and next steps. 
         Language: Greek. Use professional engineering terminology.`;

    const result = await geminiModel.generateContent(prompt);
    const response = await result.response;
    const draft = response.text();

    return NextResponse.json({ draft });
  } catch (error) {
    console.error('Error in generate-proposal API:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
