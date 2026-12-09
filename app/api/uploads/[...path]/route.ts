import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

// Pictures are looked for in two places, in this order:
// 1) the permanent folder (UPLOAD_DIR, e.g. /data/uploads) - new uploads
// 2) public/uploads - older pictures that are stored in GitHub
const searchFolders = (): string[] => {
  const folders: string[] = [];
  if (process.env.UPLOAD_DIR) folders.push(path.resolve(process.env.UPLOAD_DIR));
  folders.push(path.join(process.cwd(), 'public', 'uploads'));
  return folders;
};

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  try {
    // Await params for Next.js 15 compatibility
    const resolvedParams = await params;

    // Join the path segments
    const filePath = resolvedParams.path.join('/');

    // Find the file in the first folder that has it
    let fullPath = '';
    for (const folder of searchFolders()) {
      const candidate = path.join(folder, filePath);
      // Safety: never read outside the uploads folder
      if (!candidate.startsWith(folder + path.sep)) continue;
      if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
        fullPath = candidate;
        break;
      }
    }

    if (!fullPath) {
      return new NextResponse('File not found', { status: 404 });
    }

    // Read the file
    const fileBuffer = fs.readFileSync(fullPath);

    // Determine content type based on file extension
    const ext = path.extname(fullPath).toLowerCase();
    const contentTypeMap: { [key: string]: string } = {
      '.jpg': 'image/jpeg',
      '.jpeg': 'image/jpeg',
      '.png': 'image/png',
      '.gif': 'image/gif',
      '.webp': 'image/webp',
    };

    const contentType = contentTypeMap[ext] || 'application/octet-stream';

    // Return the file with appropriate headers
    return new NextResponse(fileBuffer, {
      headers: {
        'Content-Type': contentType,
        'Cache-Control': 'public, max-age=31536000, immutable',
      },
    });
  } catch (error) {
    console.error('Error serving upload:', error);
    return new NextResponse('Internal Server Error', { status: 500 });
  }
}
