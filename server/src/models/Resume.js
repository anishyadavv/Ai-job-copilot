import mongoose from 'mongoose';

/**
 * Resume metadata only — PDF content stays on disk, not in MongoDB.
 * filePath is relative to server/uploads/ (e.g. "userId/1234-resume.pdf").
 */
const resumeSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    originalFileName: { type: String, required: true },
    storedFileName: { type: String, required: true },
    filePath: { type: String, required: true },
    fileSize: { type: Number, default: 0 },
    mimeType: { type: String, default: 'application/pdf' },
  },
  { timestamps: true }
);

resumeSchema.index({ user: 1, createdAt: -1 });

const Resume = mongoose.model('Resume', resumeSchema);
export default Resume;
