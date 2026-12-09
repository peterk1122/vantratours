import path from 'path';
import { mkdir, writeFile } from 'fs/promises';
import sharp from 'sharp';

// Where uploaded pictures are saved.
// On the server this is a permanent folder (set UPLOAD_DIR=/data/uploads in Coolify).
// If UPLOAD_DIR is not set, it falls back to the old folder: public/uploads.
export const getUploadDir = (): string =>
  process.env.UPLOAD_DIR
    ? path.resolve(process.env.UPLOAD_DIR)
    : path.join(process.cwd(), 'public', 'uploads');

export const uploadImage = async (file: File): Promise<string> => {
  const bytes = await file.arrayBuffer();
  const buffer = Buffer.from(bytes);

  // Create a unique filename
  const filename = `pkg-${Date.now()}-${file.name.replace(/\.[^/.]+$/, "").replace(/\s+/g, '-')}.jpg`;
  const uploadDir = getUploadDir();
  const filepath = path.join(uploadDir, filename);

  // Make sure the folder exists
  await mkdir(uploadDir, { recursive: true });

  // Resize and compress
  const compressedBuffer = await sharp(buffer)
    .resize(800, null, { withoutEnlargement: true })
    .jpeg({ quality: 80 })
    .toBuffer();

  await writeFile(filepath, compressedBuffer);
  return `/api/uploads/${filename}`;
};
