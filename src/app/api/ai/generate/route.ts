import { NextResponse } from 'next/server';
import { generateAISound } from '@/lib/ai/soundGenerator';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { prompt, duration } = body;

    if (!prompt || typeof prompt !== 'string' || prompt.trim().length === 0) {
      return NextResponse.json(
        { success: false, error: 'Se requiere un prompt descriptivo del sonido ambiental.' },
        { status: 400 }
      );
    }

    const durationSeconds = Math.max(5, Math.min(60, Number(duration) || 15));
    const track = await generateAISound(prompt.trim(), durationSeconds);

    return NextResponse.json({
      success: true,
      track,
      message: `Sonido "${prompt}" generado y guardado en /media/audio exitosamente.`,
    });
  } catch (error) {
    console.error('Error generating AI sound:', error);
    return NextResponse.json(
      { success: false, error: (error as Error).message },
      { status: 500 }
    );
  }
}
