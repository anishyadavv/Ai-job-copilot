import { relative } from 'path';
import Resume from '../models/Resume.js';
import Application from '../models/Application.js';
import { uploadsDir } from '../config/multer.js';
import { deleteResumeFile } from '../services/resumeFileService.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { AppError } from '../utils/AppError.js';
import { findOwnedResume } from '../utils/ownership.js';

/** GET /api/resumes — list current user's resumes (metadata only) */
export const listResumes = asyncHandler(async (req, res) => {
  const resumes = await Resume.find({ user: req.user._id }).sort({ createdAt: -1 });
  res.json({ success: true, data: resumes });
});

/** POST /api/resumes — upload PDF (metadata in DB, file on disk) */
export const uploadResume = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new AppError('PDF resume file is required', 400);
  }

  const filePath = relative(uploadsDir, req.file.path).replace(/\\/g, '/');

  const resume = await Resume.create({
    user: req.user._id,
    originalFileName: req.file.originalname,
    storedFileName: req.file.filename,
    filePath,
    fileSize: req.file.size,
    mimeType: req.file.mimetype,
  });

  res.status(201).json({ success: true, data: resume });
});

/** DELETE /api/resumes/:id */
export const deleteResume = asyncHandler(async (req, res) => {
  const resume = await findOwnedResume(req.user._id, req.params.id);

  const inUse = await Application.countDocuments({ resume: resume._id });
  if (inUse > 0) {
    throw new AppError(
      `Cannot delete — resume is used by ${inUse} application(s). Delete those applications first.`,
      400
    );
  }

  await deleteResumeFile(resume);
  await resume.deleteOne();

  res.json({ success: true, message: 'Resume deleted' });
});
