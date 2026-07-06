import { Router } from 'express';
import { uploadResume } from '../config/multer.js';
import {
  listApplications,
  getApplication,
  createApplication,
  updateStatus,
  deleteApplication,
  analyzeJob,
  optimizeResume,
  generateCoverLetter,
} from '../controllers/applicationController.js';

const router = Router();

router.get('/', listApplications);
router.get('/:id', getApplication);
router.post('/', uploadResume.single('resume'), createApplication);
router.patch('/:id/status', updateStatus);
router.delete('/:id', deleteApplication);

router.post('/:id/analyze', analyzeJob);
router.post('/:id/optimize-resume', optimizeResume);
router.post('/:id/cover-letter', generateCoverLetter);

export default router;
