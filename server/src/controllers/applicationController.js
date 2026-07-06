import Application from '../models/Application.js';
import Resume from '../models/Resume.js';
import { relative } from 'path';
import { uploadsDir } from '../config/multer.js';
import { getResumeText } from '../services/resumeFileService.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { AppError } from '../utils/AppError.js';
import { findOwnedApplication, findOwnedResume } from '../utils/ownership.js';
import * as aiService from '../services/aiService.js';

/** Resolve resume for new application: existing id or new upload */
async function resolveResumeForCreate(req) {
  const { resumeId } = req.body;

  if (resumeId) {
    return findOwnedResume(req.user._id, resumeId);
  }

  if (req.file) {
    const filePath = relative(uploadsDir, req.file.path).replace(/\\/g, '/');
    return Resume.create({
      user: req.user._id,
      originalFileName: req.file.originalname,
      storedFileName: req.file.filename,
      filePath,
      fileSize: req.file.size,
      mimeType: req.file.mimetype,
    });
  }

  throw new AppError('Resume is required — select an existing resume or upload a PDF', 400);
}

/** GET /api/applications */
export const listApplications = asyncHandler(async (req, res) => {
  const applications = await Application.find({ user: req.user._id })
    .sort({ updatedAt: -1 })
    .populate('resume', 'originalFileName createdAt');

  res.json({ success: true, data: applications });
});

/** GET /api/applications/:id */
export const getApplication = asyncHandler(async (req, res) => {
  const application = await findOwnedApplication(req.user._id, req.params.id);
  res.json({ success: true, data: application });
});

/** POST /api/applications */
export const createApplication = asyncHandler(async (req, res) => {
  const { jobTitle, company, jobDescription } = req.body;

  if (!jobTitle?.trim() || !jobDescription?.trim()) {
    throw new AppError('Job title and job description are required', 400);
  }

  const resume = await resolveResumeForCreate(req);

  const application = await Application.create({
    user: req.user._id,
    resume: resume._id,
    jobTitle: jobTitle.trim(),
    company: (company || '').trim(),
    jobDescription: jobDescription.trim(),
  });

  await application.populate('resume', 'originalFileName createdAt');
  res.status(201).json({ success: true, data: application });
});

/** PATCH /api/applications/:id/status */
export const updateStatus = asyncHandler(async (req, res) => {
  const { status, notes } = req.body;
  const validStatuses = ['draft', 'applied', 'interview', 'offer', 'rejected', 'withdrawn'];

  if (!validStatuses.includes(status)) {
    throw new AppError(`Invalid status. Must be one of: ${validStatuses.join(', ')}`, 400);
  }

  const application = await findOwnedApplication(req.user._id, req.params.id);

  application.status = status;
  if (notes !== undefined) application.notes = notes;
  if (status === 'applied' && !application.appliedAt) {
    application.appliedAt = new Date();
  }

  await application.save();
  res.json({ success: true, data: application });
});

/** DELETE /api/applications/:id */
export const deleteApplication = asyncHandler(async (req, res) => {
  const application = await findOwnedApplication(req.user._id, req.params.id);
  await application.deleteOne();
  res.json({ success: true, message: 'Application deleted' });
});

/** POST /api/applications/:id/analyze */
export const analyzeJob = asyncHandler(async (req, res) => {
  const application = await findOwnedApplication(req.user._id, req.params.id);
  const resumeText = await getResumeText(application.resume);

  const analysis = await aiService.analyzeJobMatch(
    resumeText,
    application.jobDescription,
    application.jobTitle,
    application.company
  );

  application.jobAnalysis = { ...analysis, analyzedAt: new Date() };
  await application.save();

  res.json({ success: true, data: application });
});

/** POST /api/applications/:id/optimize-resume */
export const optimizeResume = asyncHandler(async (req, res) => {
  const application = await findOwnedApplication(req.user._id, req.params.id);
  const resumeText = await getResumeText(application.resume);

  const optimization = await aiService.optimizeResume(
    resumeText,
    application.jobDescription,
    application.jobTitle,
    application.jobAnalysis
  );

  application.resumeOptimization = { ...optimization, optimizedAt: new Date() };
  await application.save();

  res.json({ success: true, data: application });
});

/** POST /api/applications/:id/cover-letter */
export const generateCoverLetter = asyncHandler(async (req, res) => {
  const application = await findOwnedApplication(req.user._id, req.params.id);
  const resumeText = await getResumeText(application.resume);

  const content = await aiService.generateCoverLetter(
    resumeText,
    application.jobDescription,
    application.jobTitle,
    application.company
  );

  application.coverLetter = { content, generatedAt: new Date() };
  await application.save();

  res.json({ success: true, data: application });
});
