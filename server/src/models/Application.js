import mongoose from 'mongoose';

/**
 * Job application — owned by a user, linked to a resume file (no resume text stored here).
 */
const applicationSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    resume: { type: mongoose.Schema.Types.ObjectId, ref: 'Resume', required: true },

    jobTitle: { type: String, required: true, trim: true },
    company: { type: String, trim: true, default: '' },
    jobDescription: { type: String, required: true },

    jobAnalysis: {
      matchScore: { type: Number, min: 0, max: 100 },
      summary: { type: String, default: '' },
      requiredSkills: [{ type: String }],
      matchingSkills: [{ type: String }],
      skillGaps: [{ type: String }],
      recommendations: [{ type: String }],
      analyzedAt: { type: Date },
    },

    resumeOptimization: {
      optimizedSummary: { type: String, default: '' },
      bulletSuggestions: [{ type: String }],
      keywordAdditions: [{ type: String }],
      optimizedAt: { type: Date },
    },

    coverLetter: {
      content: { type: String, default: '' },
      generatedAt: { type: Date },
    },

    status: {
      type: String,
      enum: ['draft', 'applied', 'interview', 'offer', 'rejected', 'withdrawn'],
      default: 'draft',
    },
    appliedAt: { type: Date },
    notes: { type: String, default: '' },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

applicationSchema.virtual('hasAnalysis').get(function () {
  return Boolean(this.jobAnalysis?.analyzedAt);
});

applicationSchema.index({ user: 1, createdAt: -1 });
applicationSchema.index({ user: 1, status: 1 });

const Application = mongoose.model('Application', applicationSchema);
export default Application;
