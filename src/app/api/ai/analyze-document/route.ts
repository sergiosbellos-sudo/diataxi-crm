import { NextResponse } from 'next/server';
import { analyzeDocument } from '@/lib/ai/gemini';

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;

    if (!file) {
      return NextResponse.json({ error: 'No file uploaded' }, { status: 400 });
    }

    // Convert file to buffer
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // Analyze with Gemini
    const analysis = await analyzeDocument(buffer, file.type);

    if (!analysis) {
      return NextResponse.json({ error: 'Failed to analyze document' }, { status: 500 });
    }

    return NextResponse.json(analysis);
  } catch (error) {
    console.error('Error in analyze-document API:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
