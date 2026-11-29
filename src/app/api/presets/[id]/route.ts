import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db/mongodb';
import { PresetModel } from '@/models/Preset';

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const conn = await connectToDatabase();
    if (!conn) {
      return NextResponse.json({
        success: true,
        message: 'Deleted locally',
      });
    }

    await PresetModel.findByIdAndDelete(id);
    return NextResponse.json({
      success: true,
      message: 'Preset eliminado de MongoDB.',
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: (error as Error).message },
      { status: 500 }
    );
  }
}
