import express from 'express';
import {
  uploadFileEndpoint,
  fetchFiles,
  deleteFileEndpoint,
} from '../controllers/fileController.js';
import { protect } from '../middlewares/auth.js';
import upload from '../middlewares/upload.js';

const router = express.Router();

router.post('/upload', protect, upload.single('file'), uploadFileEndpoint);
router.get('/', protect, fetchFiles);
router.delete('/:id', protect, deleteFileEndpoint);

export default router;
