import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db/mongodb';
import { PresetModel } from '@/models/Preset';
import { DEFAULT_PRESETS } from '@/lib/audio/defaultSounds';

export async function GET() {
  try {
    const conn = await connectToDatabase();
    if (!conn) {
      // Return default presets when MongoDB is not connected
      return NextResponse.json({
        success: true,
        presets: DEFAULT_PRESETS,
        isUsingDatabase: false,
      });
    }

    const dbPresets = await PresetModel.find({}).sort({ createdAt: -1 }).lean();

    // Map MongoDB _id to id string
    const mappedDbPresets = dbPresets.map((p: any) => ({
      id: String(p._id),
      name: p.name,
      description: p.description,
      isCustom: true,
      tracks: p.tracks,
      binaural: p.binaural,
      visualizer: p.visualizer,
      createdAt: p.createdAt?.toISOString(),
    }));

    const allPresets = [...DEFAULT_PRESETS, ...mappedDbPresets];

    return NextResponse.json({
      success: true,
      presets: allPresets,
      isUsingDatabase: true,
    });
  } catch (error) {
    console.error('Error fetching presets:', error);
    return NextResponse.json({
      success: true,
      presets: DEFAULT_PRESETS,
      isUsingDatabase: false,
    });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { name, description, tracks, binaural, visualizer } = body;

    if (!name) {
      return NextResponse.json(
        { success: false, error: 'El nombre del preset es requerido.' },
        { status: 400 }
      );
    }

    const conn = await connectToDatabase();
    if (!conn) {
      return NextResponse.json({
        success: false,
        fallbackLocalStorage: true,
        message: 'Base de datos no disponible, guardado en almacenamiento local.',
      });
    }

    const newPreset = await PresetModel.create({
      name,
      description: description || '',
      isCustom: true,
      tracks: tracks || [],
      binaural: binaural || {},
      visualizer: visualizer || {},
    });

    return NextResponse.json({
      success: true,
      preset: {
        id: newPreset._id.toString(),
        name: newPreset.name,
        description: newPreset.description,
        isCustom: true,
        tracks: newPreset.tracks,
        binaural: newPreset.binaural,
        visualizer: newPreset.visualizer,
        createdAt: newPreset.createdAt.toISOString(),
      },
      message: 'Preset guardado exitosamente en MongoDB.',
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: (error as Error).message },
      { status: 500 }
    );
  }
}
