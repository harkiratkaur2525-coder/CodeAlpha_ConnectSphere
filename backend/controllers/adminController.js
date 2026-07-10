import User from '../models/User.js';
import Meeting from '../models/Meeting.js';
import Message from '../models/Message.js';
import File from '../models/File.js';

// @desc    Get dashboard analytics
// @route   GET /api/admin/analytics
// @access  Private/Admin
export const getAnalytics = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalMeetings = await Meeting.countDocuments();
    const totalMessages = await Message.countDocuments();
    const totalFiles = await File.countDocuments({ isDeleted: false });

    // Users status breakdown
    const activeUsers = await User.countDocuments({ status: { $in: ['online', 'away'] } });

    // File type distribution
    const fileStats = await File.aggregate([
      { $match: { isDeleted: false } },
      { $group: { _id: '$fileType', count: { $sum: 1 }, totalSize: { $sum: '$fileSize' } } },
    ]);

    // Meeting status breakdown
    const scheduledMeetings = await Meeting.countDocuments({ status: 'scheduled' });
    const activeMeetings = await Meeting.countDocuments({ status: 'active' });
    const completedMeetings = await Meeting.countDocuments({ status: 'completed' });

    // Monthly user registrations (last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
    
    const userRegistrations = await User.aggregate([
      { $match: { createdAt: { $gte: sixMonthsAgo } } },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
          },
          count: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]);

    // Monthly meeting frequencies (last 6 months)
    const meetingStats = await Meeting.aggregate([
      { $match: { createdAt: { $gte: sixMonthsAgo } } },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
          },
          count: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]);

    res.json({
      summary: {
        totalUsers,
        totalMeetings,
        totalMessages,
        totalFiles,
        activeUsers,
        activeMeetings,
      },
      meetings: {
        scheduled: scheduledMeetings,
        active: activeMeetings,
        completed: completedMeetings,
      },
      fileStats,
      userRegistrations,
      meetingStats,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all users (with pagination & search)
// @route   GET /api/admin/users
// @access  Private/Admin
export const getAllUsers = async (req, res) => {
  const searchQuery = req.query.search || '';

  try {
    const query = searchQuery
      ? {
          $or: [
            { name: { $regex: searchQuery, $options: 'i' } },
            { email: { $regex: searchQuery, $options: 'i' } },
          ],
        }
      : {};

    const users = await User.find(query).sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update user role or status
// @route   PUT /api/admin/users/:id
// @access  Private/Admin
export const updateUserByAdmin = async (req, res) => {
  const { role, name, email } = req.body;

  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    user.role = role || user.role;
    user.name = name || user.name;
    user.email = email || user.email;

    await user.save();
    res.json({ message: 'User updated successfully', user });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete user
// @route   DELETE /api/admin/users/:id
// @access  Private/Admin
export const deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (user._id.toString() === req.user._id.toString()) {
      return res.status(400).json({ message: 'You cannot delete yourself' });
    }

    await User.deleteOne({ _id: user._id });
    res.json({ success: true, message: 'User deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all meetings
// @route   GET /api/admin/meetings
// @access  Private/Admin
export const getAllMeetings = async (req, res) => {
  try {
    const meetings = await Meeting.find()
      .populate('host', 'name email avatar')
      .sort({ createdAt: -1 });
    res.json(meetings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all files
// @route   GET /api/admin/files
// @access  Private/Admin
export const getAllFiles = async (req, res) => {
  try {
    const files = await File.find({ isDeleted: false })
      .populate('uploader', 'name email avatar')
      .sort({ createdAt: -1 });
    res.json(files);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
