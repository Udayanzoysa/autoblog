import { BadRequestException } from '@nestjs/common';
import sharp from 'sharp';

export async function normalizeEditorialImage(base64: string): Promise<Buffer> {
  const input = Buffer.from(base64, 'base64');
  if (input.length > 5 * 1024 * 1024) {
    throw new BadRequestException('The image must be 5 MiB or smaller');
  }

  const png = input
    .subarray(0, 8)
    .equals(Buffer.from('89504e470d0a1a0a', 'hex'));
  const jpeg = input.subarray(0, 3).equals(Buffer.from('ffd8ff', 'hex'));
  const webp =
    input.toString('ascii', 0, 4) === 'RIFF' &&
    input.toString('ascii', 8, 12) === 'WEBP';
  if (!png && !jpeg && !webp) {
    throw new BadRequestException('Attach a JPEG, PNG, or WebP image');
  }

  try {
    return await sharp(input, { limitInputPixels: 24_000_000 })
      .autoOrient()
      .resize(2_000, 2_000, { fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 82 })
      .toBuffer();
  } catch {
    throw new BadRequestException(
      'The image could not be decoded within the size limits',
    );
  }
}
