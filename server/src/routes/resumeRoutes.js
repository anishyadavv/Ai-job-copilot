import { Router } from 'express';
import { uploadResume } from '../config/multer.js';
import { listResumes, uploadResume as uploadResumeHandler, deleteResume } from '../controllers/resumeController.js';

const router = Router();

router.get('/', listResumes);
router.post('/', uploadResume.single('resume'), uploadResumeHandler);
router.delete('/:id', deleteResume);

export default router;
