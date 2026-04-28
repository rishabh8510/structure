import multer from 'multer';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import { env } from '../config/env.js';
import { BadRequestError } from '../utils/appError.js';

const UPLOAD_PATH = env.UPLOAD_PATH || './uploads';
const MAX_FILE_SIZE = parseInt(env.MAX_FILE_SIZE) || 5 * 1024 * 1024; // 5MB

// ─── Ensure upload directories exist ─────────────────────────
['avatars', 'documents', 'images'].forEach((dir) => {
  const fullPath = path.join(UPLOAD_PATH, dir);
  if (!fs.existsSync(fullPath)) fs.mkdirSync(fullPath, { recursive: true });
});

// ─── Storage engine ───────────────────────────────────────────
function diskStorage(subDir) {
  return multer.diskStorage({
    destination: (_req, _file, cb) => {
      cb(null, path.join(UPLOAD_PATH, subDir));
    },
    filename: (_req, file, cb) => {
      const uniqueSuffix = crypto.randomBytes(16).toString('hex');
      const ext = path.extname(file.originalname).toLowerCase();
      cb(null, `${subDir}-${uniqueSuffix}${ext}`);
    },
  });
}

// ─── File type filters ────────────────────────────────────────
const imageFilter = (_req, file, cb) => {
  const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
  if (allowed.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new BadRequestError('Only JPEG, PNG, WebP, and GIF images are allowed'), false);
  }
};

const documentFilter = (_req, file, cb) => {
  const allowed = [
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'text/plain',
  ];
  if (allowed.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new BadRequestError('Only PDF, DOC, DOCX, XLS, XLSX, and TXT files are allowed'), false);
  }
};

const mixedFilter = (_req, file, cb) => {
  const allowed = [
    'image/jpeg', 'image/png', 'image/webp', 'image/gif',
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  ];
  if (allowed.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new BadRequestError('File type not allowed'), false);
  }
};

// ─── Multer instances ─────────────────────────────────────────
export const avatarUpload = multer({
  storage:    diskStorage('avatars'),
  fileFilter: imageFilter,
  limits:     { fileSize: 2 * 1024 * 1024 }, // 2MB for avatars
});

export const imageUpload = multer({
  storage:    diskStorage('images'),
  fileFilter: imageFilter,
  limits:     { fileSize: MAX_FILE_SIZE },
});

export const documentUpload = multer({
  storage:    diskStorage('documents'),
  fileFilter: documentFilter,
  limits:     { fileSize: MAX_FILE_SIZE },
});

export const mixedUpload = multer({
  storage:    diskStorage('images'),
  fileFilter: mixedFilter,
  limits:     { fileSize: MAX_FILE_SIZE },
});

// ─── Multer error handler middleware ──────────────────────────
export function handleMulterError(err, _req, _res, next) {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return next(new BadRequestError(`File too large. Maximum size is ${MAX_FILE_SIZE / 1024 / 1024}MB`));
    }
    return next(new BadRequestError(`Upload error: ${err.message}`));
  }
  next(err);
}
