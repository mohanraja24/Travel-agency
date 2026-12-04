import fs from 'fs';
import { cloudinary, isCloudinaryConfigured } from '../config/cloudinary';

export interface UploadedImageResult {
  url: string;
  publicId?: string;
  storage: 'cloudinary' | 'local';
}

export const processUploadedImage = async (
  file: Express.Multer.File,
  folder = 'aurelia-voyages'
): Promise<UploadedImageResult> => {
  if (isCloudinaryConfigured) {
    try {
      const result = await cloudinary.uploader.upload(file.path, {
        folder,
        resource_type: 'image',
        transformation: [{ quality: 'auto', fetch_format: 'auto' }],
      });
      if (fs.existsSync(file.path)) {
        fs.unlinkSync(file.path);
      }
      return {
        url: result.secure_url,
        publicId: result.public_id,
        storage: 'cloudinary',
      };
    } catch (error) {
      console.error('Cloudinary upload failed, falling back to local storage:', error);
    }
  }

  return {
    url: `/uploads/${file.filename}`,
    storage: 'local',
  };
};
