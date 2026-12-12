import fs from 'fs/promises';
import path from 'path';
import crypto from 'crypto';
import cloudinary, { configureCloudinary, isCloudinaryConfigured } from '../config/cloudinary.js';

const UPLOADS_DIR = path.resolve(process.cwd(), 'uploads');

const ensureUploadsDir = async (subDir) => {
  const dirPath = path.join(UPLOADS_DIR, subDir);
  await fs.mkdir(dirPath, { recursive: true });
  return dirPath;
};

const uploadBufferToCloudinary = (buffer, options) => {
  configureCloudinary();
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(options, (error, result) => {
      if (error) return reject(error);
      resolve(result);
    });
    stream.end(buffer);
  });
};

export const uploadResumeFile = async (file, userId) => {
  const ext = path.extname(file.originalname) || '.pdf';
  const safeBaseName = `${userId}_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;

  if (isCloudinaryConfigured()) {
    const result = await uploadBufferToCloudinary(file.buffer, {
      folder: 'hiretrack/resumes',
      resource_type: 'raw',
      public_id: `${safeBaseName}${ext}`,
    });
    return {
      url: result.secure_url,
      publicId: result.public_id,
      originalName: file.originalname,
      uploadedAt: new Date(),
    };
  }

  // Local fallback when Cloudinary credentials are not configured
  const dir = await ensureUploadsDir('resumes');
  const fileName = `${safeBaseName}${ext}`;
  await fs.writeFile(path.join(dir, fileName), file.buffer);

  return {
    url: `/uploads/resumes/${fileName}`,
    publicId: `local:resumes/${fileName}`,
    originalName: file.originalname,
    uploadedAt: new Date(),
  };
};

export const uploadLogoFile = async (file, userId) => {
  const ext = path.extname(file.originalname) || '.png';
  const safeBaseName = `logo_${userId}_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;

  if (isCloudinaryConfigured()) {
    const result = await uploadBufferToCloudinary(file.buffer, {
      folder: 'hiretrack/logos',
      resource_type: 'image',
      public_id: safeBaseName,
    });
    return {
      url: result.secure_url,
      publicId: result.public_id,
    };
  }

  const dir = await ensureUploadsDir('logos');
  const fileName = `${safeBaseName}${ext}`;
  await fs.writeFile(path.join(dir, fileName), file.buffer);

  return {
    url: `/uploads/logos/${fileName}`,
    publicId: `local:logos/${fileName}`,
  };
};

export const removeStoredFile = async (publicId, resourceType = 'raw') => {
  if (!publicId) return;
  try {
    if (publicId.startsWith('local:')) {
      const relative = publicId.replace('local:', '');
      const fullPath = path.join(UPLOADS_DIR, relative);
      await fs.unlink(fullPath).catch(() => {});
    } else if (isCloudinaryConfigured()) {
      configureCloudinary();
      await cloudinary.uploader.destroy(publicId, { resource_type: resourceType });
    }
  } catch {
    // Non-fatal cleanup error
  }
};
