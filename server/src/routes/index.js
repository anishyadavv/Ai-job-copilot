import { Router } from 'express';
import authRoutes from './authRoutes.js';
import resumeRoutes from './resumeRoutes.js';
import applicationRoutes from './applicationRoutes.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.get('/health', (_req, res) => {
  res.json({
    success: true,
    message: 'AI Job Application Copilot API is running',
    timestamp: new Date().toISOString(),
  });
});

router.use('/auth', authRoutes);
router.use('/resumes', protect, resumeRoutes);
router.use('/applications', protect, applicationRoutes);

export default router;
