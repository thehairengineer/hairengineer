import { v2 as cloudinary } from 'cloudinary';

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export interface UploadResult {
  url: string;
  publicId: string;
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export async function uploadImage(
  file: string,
  folder: string = 'hairengineer',
  maxRetries: number = 5
): Promise<UploadResult> {
  let lastError: Error | null = null;
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      const result = await cloudinary.uploader.upload(file, {
        folder: `hairengineer/${folder}`,
        resource_type: 'image',
        chunk_size: 6000000,
        timeout: 180000,
        transformation: [
          { width: 800, height: 800, crop: 'limit' },
          { quality: 'auto:good' },
          { fetch_format: 'auto' },
        ],
      });
      return { url: result.secure_url, publicId: result.public_id };
    } catch (error: unknown) {
      lastError = error instanceof Error ? error : new Error(String(error));
      if (attempt < maxRetries) {
        const delay = Math.min(1000 * Math.pow(2, attempt - 1), 10000);
        await sleep(delay);
      }
    }
  }
  if (lastError?.message?.includes('timeout')) {
    throw new Error('Upload timed out. Try a smaller image or better connection.');
  }
  throw new Error('Failed to upload image. Please try again.');
}

export function generateUploadSignature(folder: string = 'hairengineer') {
  const timestamp = Math.round(Date.now() / 1000);
  const signature = cloudinary.utils.api_sign_request(
    {
      timestamp,
      folder: `hairengineer/${folder}`,
      transformation: 'w_800,h_800,c_limit,q_auto:good,f_auto',
    },
    process.env.CLOUDINARY_API_SECRET || ''
  );
  return {
    signature,
    timestamp,
    cloudName: process.env.CLOUDINARY_CLOUD_NAME,
    apiKey: process.env.CLOUDINARY_API_KEY,
    folder: `hairengineer/${folder}`,
  };
}

export async function deleteImage(publicId: string): Promise<void> {
  try {
    await cloudinary.uploader.destroy(publicId);
  } catch (error) {
    console.error('Cloudinary delete error:', error);
    throw new Error('Failed to delete image');
  }
}

export default cloudinary;
