import { Response } from 'express';
import { processUploadedImage } from '../services/upload.service';
import { AuthRequest } from '../types';
import { ApiError } from '../utils/ApiError';
import { sendSuccess } from '../utils/ApiResponse';
import { asyncHandler } from '../utils/asyncHandler';

export const uploadSingleOrMultiple = asyncHandler(async (req: AuthRequest, res: Response) => {
  const files = req.files as Express.Multer.File[] | undefined;
  const singleFile = req.file;

  if (!singleFile && (!files || files.length === 0)) {
    throw new ApiError(400, 'Please provide at least one image file to upload.');
  }

  if (singleFile) {
    const uploaded = await processUploadedImage(singleFile);
    return sendSuccess(res, 201, 'Image uploaded successfully.', uploaded);
  }

  const results = await Promise.all(files!.map((file) => processUploadedImage(file)));
  sendSuccess(res, 201, `${results.length} image(s) uploaded successfully.`, results);
});
