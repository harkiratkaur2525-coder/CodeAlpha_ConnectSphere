import multer from 'multer';

// Use memory storage to read the file into a buffer
const storage = multer.memoryStorage();

// File size limits: 10MB limit
const limits = {
  fileSize: 10 * 1024 * 1024,
};

// Optional file filtering
const fileFilter = (req, file, cb) => {
  // Allow any file type, size limitation is handled above
  cb(null, true);
};

const upload = multer({
  storage,
  limits,
  fileFilter,
});

export default upload;
