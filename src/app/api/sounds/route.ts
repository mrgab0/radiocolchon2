import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export async function GET() {
  try {
    const searchDirs = [
      path.join(process.cwd(), 'media', 'audio'),
      path.join(process.cwd(), 'public', 'media', 'audio'),
    ];

    const audioExtensions = ['.mp3', '.wav', '.ogg', '.m4a', '.flac', '.aac'];
    const foundFiles: { filename: string; path: string; sizeBytes: number }[] = [];

    for (const dir of searchDirs) {
      if (fs.existsSync(dir)) {
        const files = fs.readdirSync(dir);
        for (const file of files) {
          const ext = path.extname(file).toLowerCase();
          if (audioExtensions.includes(ext)) {
            const stat = fs.statSync(path.join(dir, file));
            foundFiles.push({
              filename: file,
              path: `/media/audio/${file}`,
              sizeBytes: stat.size,
            });
          }
        }
      }
    }

    return NextResponse.json({
      success: true,
      audioFiles: foundFiles,
      message: `Encontrados ${foundFiles.length} archivos de audio en /media/audio`,
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: (error as Error).message },
      { status: 500 }
    );
  }
}
