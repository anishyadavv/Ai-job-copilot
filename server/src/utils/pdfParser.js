import fs from 'fs/promises';
import pdf from 'pdf-parse';

/**
 * Extract plain text from a PDF file on disk.
 * Used after multer saves the uploaded resume.
 */
export async function extractTextFromPdf(filePath) {
  const buffer = await fs.readFile(filePath);
  const data = await pdf(buffer);
  return (data.text || '').trim();
}
