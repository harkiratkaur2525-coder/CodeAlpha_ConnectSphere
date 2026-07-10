import React, { useEffect, useState } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';
import {
  FaFolder,
  FaFileAlt,
  FaFileImage,
  FaFilePdf,
  FaFileArchive,
  FaFileAudio,
  FaFileVideo,
  FaTrash,
  FaDownload,
  FaPlus,
} from 'react-icons/fa';

export const FilesPage = () => {
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [filterType, setFilterType] = useState('all');

  useEffect(() => {
    fetchFiles();
  }, []);

  const fetchFiles = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/files');
      setFiles(data);
    } catch (err) {
      console.error(err.message);
      toast.error('Failed to load shared files list');
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploading(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      await api.post('/files/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      toast.success('File uploaded successfully!');
      fetchFiles();
    } catch (err) {
      toast.error('Failed to upload file');
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteFile = async (id) => {
    const confirmDelete = window.confirm('Are you sure you want to permanently delete this file?');
    if (!confirmDelete) return;

    try {
      await api.delete(`/files/${id}`);
      toast.success('File deleted successfully');
      setFiles((prev) => prev.filter((f) => f._id !== id));
    } catch (err) {
      toast.error('Failed to delete file');
    }
  };

  const getFileIcon = (type) => {
    switch (type) {
      case 'image':
        return <FaFileImage className="text-blue-500 h-5 w-5" />;
      case 'pdf':
        return <FaFilePdf className="text-red-500 h-5 w-5" />;
      case 'word':
      case 'excel':
        return <FaFileAlt className="text-emerald-500 h-5 w-5" />;
      case 'zip':
        return <FaFileArchive className="text-amber-500 h-5 w-5" />;
      case 'audio':
        return <FaFileAudio className="text-purple-500 h-5 w-5" />;
      case 'video':
        return <FaFileVideo className="text-rose-500 h-5 w-5" />;
      default:
        return <FaFileAlt className="text-slate-400 h-5 w-5" />;
    }
  };

  const filteredFiles = files.filter((f) => {
    if (filterType === 'all') return true;
    return f.fileType === filterType;
  });

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">Shared File Cabinet</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Store and retrieve files uploaded to chats, meetings, or your personal storage cabinet
          </p>
        </div>

        <label className="rounded-2xl bg-primary-500 hover:bg-primary-600 text-white font-bold text-xs px-5 py-3.5 flex items-center gap-2 cursor-pointer shadow-md shadow-primary-500/10 transition-all">
          <FaPlus /> {uploading ? 'Uploading...' : 'Upload File'}
          <input
            type="file"
            onChange={handleFileUpload}
            disabled={uploading}
            className="hidden"
          />
        </label>
      </div>

      {/* Filter Categories */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'all', label: 'All Files' },
          { id: 'image', label: 'Images' },
          { id: 'pdf', label: 'PDFs' },
          { id: 'word', label: 'Word' },
          { id: 'excel', label: 'Excel' },
          { id: 'zip', label: 'Archives' },
          { id: 'video', label: 'Videos' },
        ].map((btn) => (
          <button
            key={btn.id}
            onClick={() => setFilterType(btn.id)}
            className={`rounded-xl px-4 py-2 text-xs font-bold transition-all border ${
              filterType === btn.id
                ? 'bg-primary-500 text-white border-primary-500 shadow-sm'
                : 'bg-white hover:bg-slate-50 dark:bg-slate-900 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-350 border-slate-200/40 dark:border-slate-800/40'
            }`}
          >
            {btn.label}
          </button>
        ))}
      </div>

      {/* Files Display Shelf */}
      <div className="rounded-2xl border border-slate-200/50 dark:border-slate-800/50 bg-white/70 dark:bg-slate-900/50 backdrop-blur-md p-6 shadow-sm">
        {loading ? (
          <div className="flex justify-center p-12">
            <div className="h-8 w-8 animate-spin rounded-full border-3 border-primary-500 border-t-transparent"></div>
          </div>
        ) : filteredFiles.length === 0 ? (
          <div className="text-center p-12 text-slate-400 text-xs">
            <FaFolder className="h-10 w-10 mx-auto text-slate-300 dark:text-slate-700 mb-4" />
            No files found. Click "Upload File" to start storing attachments.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200/50 dark:border-slate-800/50 text-slate-400">
                  <th className="pb-3 font-semibold">File Name</th>
                  <th className="pb-3 font-semibold">Uploader</th>
                  <th className="pb-3 font-semibold">Date Uploaded</th>
                  <th className="pb-3 font-semibold">Size</th>
                  <th className="pb-3 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/40">
                {filteredFiles.map((file) => (
                  <tr key={file._id} className="text-slate-700 dark:text-slate-350">
                    <td className="py-3.5">
                      <div className="flex items-center gap-3">
                        {getFileIcon(file.fileType)}
                        <span className="font-bold text-slate-900 dark:text-slate-100 truncate max-w-xs">
                          {file.fileName}
                        </span>
                      </div>
                    </td>
                    <td className="py-3.5">
                      {file.uploader?.name || 'Self'}
                    </td>
                    <td className="py-3.5 text-slate-400">
                      {new Date(file.createdAt).toLocaleDateString()}
                    </td>
                    <td className="py-3.5 text-slate-450 font-medium">
                      {(file.fileSize / 1024).toFixed(1)} KB
                    </td>
                    <td className="py-3.5 text-right flex justify-end gap-1.5">
                      <a
                        href={file.fileUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="rounded-lg p-2 text-slate-450 hover:text-slate-700 dark:hover:text-slate-200"
                        title="Download"
                      >
                        <FaDownload className="h-3.5 w-3.5" />
                      </a>
                      <button
                        onClick={() => handleDeleteFile(file._id)}
                        className="rounded-lg p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20"
                        title="Delete"
                      >
                        <FaTrash className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default FilesPage;
