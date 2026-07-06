import fs from 'fs/promises';
import { join } from 'path';
import { uploadsDir } from '../config/multer.js';
import { extractTextFromPdf } from '../utils/pdfParser.js';
import { AppError } from '../utils/AppError.js';

/** Absolute path to a resume PDF on disk */
export function getResumeAbsolutePath(resume) {
  return join(uploadsDir, resume.filePath);
}

/** Read resume text from PDF file at request time (never stored in DB) */
export async function getResumeText(resume) {
  if (!resume?.filePath) {
    throw new AppError('Resume file not found', 404);
  }
  const absolutePath = getResumeAbsolutePath(resume);
  try {
    await fs.access(absolutePath);
  } catch {
    throw new AppError('Resume file missing from storage', 404);
  }
  return extractTextFromPdf(absolutePath);
}

/** Remove resume PDF from disk */
export async function deleteResumeFile(resume) {
  if (!resume?.filePath) return;
  try {
    await fs.unlink(getResumeAbsolutePath(resume));
  } catch {
    // File may already be deleted
  }
}
