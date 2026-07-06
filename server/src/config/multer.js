import multer from 'multer';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

export const uploadsDir = join(__dirname, '../../uploads');

if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

/** Ensure per-user upload directory exists */
export function ensureUserUploadDir(userId) {
  const userDir = join(uploadsDir, String(userId));
  if (!fs.existsSync(userDir)) {
    fs.mkdirSync(userDir, { recursive: true });
  }
  return userDir;
}

function pdfFileFilter(_req, file, cb) {
  if (file.mimetype === 'application/pdf') {
    cb(null, true);
  } else {
    cb(new Error('Only PDF files are allowed for resume upload'), false);
  }
}

/**
 * Multer storage scoped to the authenticated user (req.user must exist).
 * Files saved under uploads/<userId>/.
 */
export const uploadResume = multer({
  storage: multer.diskStorage({
    destination: (req, _file, cb) => {
      const userDir = ensureUserUploadDir(req.user._id);
      cb(null, userDir);
    },
    filename: (_req, file, cb) => {
      const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
      const safeName = file.originalname.replace(/[^a-zA-Z0-9.-]/g, '_');
      cb(null, `${uniqueSuffix}-${safeName}`);
    },
  }),
  fileFilter: pdfFileFilter,
  limits: { fileSize: 5 * 1024 * 1024 },
});
