import File from '../models/File.js';
import { uploadFile, deleteFile } from '../services/cloudinary.js';
import path from 'path';

// Helper to determine file category based on extension
const getFileCategory = (ext) => {
  const categories = {
    image: ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.svg'],
    pdf: ['.pdf'],
    word: ['.doc', '.docx'],
    excel: ['.xls', '.xlsx', '.csv'],
    zip: ['.zip', '.rar', '.tar', '.gz', '.7z'],
    video: ['.mp4', '.mov', '.avi', '.mkv', '.webm'],
    audio: ['.mp3', '.wav', '.ogg', '.aac', '.flac'],
  };

  const extension = ext.toLowerCase();
  for (const [category, extensions] of Object.entries(categories)) {
    if (extensions.includes(extension)) {
      return category;
    }
  }
  return 'other';
};

// @desc    Upload file to Cloudinary / Local
// @route   POST /api/files/upload
// @access  Private
export const uploadFileEndpoint = async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: 'No file uploaded' });
  }

  const { chatId, meetingId } = req.body;

  try {
    const originalName = req.file.originalname;
    const fileExt = path.extname(originalName);
    const fileCategory = getFileCategory(fileExt);

    // Upload using Cloudinary or local fallback service
    const uploadResult = await uploadFile(req.file, 'attachments');

    const fileData = {
      uploader: req.user._id,
      fileName: originalName,
      fileUrl: uploadResult.url,
      fileType: fileCategory,
      fileSize: req.file.size,
      fileExtension: fileExt,
    };

    if (chatId) fileData.chat = chatId;
    if (meetingId) fileData.meetingId = meetingId;

    const file = await File.create(fileData);
    res.status(201).json(file);
  } catch (error) {
    console.error('File upload controller error:', error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Fetch files
// @route   GET /api/files
// @access  Private
export const fetchFiles = async (req, res) => {
  const { chatId, meetingId } = req.query;

  try {
    let query = { isDeleted: false };

    if (chatId) {
      query.chat = chatId;
    } else if (meetingId) {
      query.meetingId = meetingId;
    } else {
      // Default: retrieve user's own uploaded files
      query.uploader = req.user._id;
    }

    const files = await File.find(query)
      .populate('uploader', 'name avatar email')
      .sort({ createdAt: -1 });

    res.json(files);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete a file (soft delete)
// @route   DELETE /api/files/:id
// @access  Private
export const deleteFileEndpoint = async (req, res) => {
  try {
    const file = await File.findById(req.params.id);

    if (!file) {
      return res.status(404).json({ message: 'File not found' });
    }

    // Check if the user is the uploader or an admin
    if (file.uploader.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to delete this file' });
    }

    // Extract public_id/filename from URL or model
    const fileParts = file.fileUrl.split('/');
    const publicIdWithFormat = fileParts[fileParts.length - 1];
    const folderName = fileParts[fileParts.length - 2];
    
    // For Cloudinary, we want "folder/public_id" (excluding extension for images)
    // For local, we just delete using the filename
    let publicId = publicIdWithFormat;
    if (file.fileUrl.includes('cloudinary.com')) {
      const publicIdNoExt = publicIdWithFormat.split('.')[0];
      publicId = `${folderName}/${publicIdNoExt}`;
    }

    // Call deletion service
    await deleteFile(publicId);

    // Soft delete in DB
    file.isDeleted = true;
    await file.save();

    res.json({ success: true, message: 'File deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
