import Application from '../models/Application.js';
import Resume from '../models/Resume.js';
import { AppError } from '../utils/AppError.js';

/** Find application owned by user, with resume populated */
export async function findOwnedApplication(userId, applicationId) {
  const application = await Application.findOne({ _id: applicationId, user: userId }).populate(
    'resume'
  );
  if (!application) {
    throw new AppError('Application not found', 404);
  }
  return application;
}

/** Find resume owned by user */
export async function findOwnedResume(userId, resumeId) {
  const resume = await Resume.findOne({ _id: resumeId, user: userId });
  if (!resume) {
    throw new AppError('Resume not found', 404);
  }
  return resume;
}
