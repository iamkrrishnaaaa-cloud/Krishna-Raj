import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import multer from 'multer';
import {
  UPLOADS_MEDIA_DIR,
  UPLOADS_SCREENSHOTS_DIR,
  ensureStorageDirs,
} from './store.ts';

ensureStorageDirs();

const IMAGE_MIME_EXT: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/jpg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
};

const VIDEO_MIME_EXT: Record<string, string> = {
  'video/mp4': '.mp4',
  'video/webm': '.webm',
  'video/quicktime': '.mov',
};

const ALL_MEDIA_MIME_EXT: Record<string, string> = {
  ...IMAGE_MIME_EXT,
  ...VIDEO_MIME_EXT,
};

function createDiskStorage(targetDir: string, allowedMimes: Record<string, string>) {
  return multer.diskStorage({
    destination: (_req, _file, cb) => {
      ensureStorageDirs();
      cb(null, targetDir);
    },
    filename: (_req, file, cb) => {
      const ext = allowedMimes[file.mimetype.toLowerCase()];
      if (!ext) {
        cb(new Error('Unsupported file type.'), '');
        return;
      }
      cb(null, `${Date.now()}-${crypto.randomUUID()}${ext}`);
    },
  });
}

export const uploadMediaFiles = multer({
  storage: createDiskStorage(UPLOADS_MEDIA_DIR, ALL_MEDIA_MIME_EXT),
  limits: {
    fileSize: 45 * 1024 * 1024, // Up to 45MB for videos
    files: 10,
  },
  fileFilter: (_req, file, cb) => {
    if (ALL_MEDIA_MIME_EXT[file.mimetype.toLowerCase()]) {
      cb(null, true);
    } else {
      cb(new Error('Only JPG, PNG, WEBP images and MP4, WEBM, MOV videos are allowed.'));
    }
  },
});

export const uploadPaymentScreenshot = multer({
  storage: createDiskStorage(UPLOADS_SCREENSHOTS_DIR, IMAGE_MIME_EXT),
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB max for payment screenshot
    files: 1,
  },
  fileFilter: (_req, file, cb) => {
    if (IMAGE_MIME_EXT[file.mimetype.toLowerCase()]) {
      cb(null, true);
    } else {
      cb(new Error('Only JPG, PNG, or WEBP screenshots are allowed.'));
    }
  },
});

export function resolveSafeUploadPath(baseDir: string, requestedFilename: string): string | null {
  const cleanName = path.basename(requestedFilename || '');
  if (!cleanName || cleanName !== requestedFilename || !/^[a-zA-Z0-9._-]+$/.test(cleanName)) {
    return null;
  }
  const resolvedBase = path.resolve(baseDir);
  const resolvedTarget = path.resolve(resolvedBase, cleanName);
  if (!resolvedTarget.startsWith(resolvedBase + path.sep)) {
    return null;
  }
  if (!fs.existsSync(resolvedTarget)) {
    return null;
  }
  return resolvedTarget;
}
