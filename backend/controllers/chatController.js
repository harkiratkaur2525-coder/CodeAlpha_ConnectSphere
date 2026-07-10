import Chat from '../models/Chat.js';
import Message from '../models/Message.js';
import User from '../models/User.js';

// @desc    Access or create direct 1-to-1 chat
// @route   POST /api/chats
// @access  Private
export const accessChat = async (req, res) => {
  const { userId } = req.body;

  if (!userId) {
    return res.status(400).json({ message: 'UserId param not sent with request' });
  }

  try {
    // Check if chat already exists
    let isChat = await Chat.find({
      isGroupChat: false,
      $and: [
        { users: { $elemMatch: { $eq: req.user._id } } },
        { users: { $elemMatch: { $eq: userId } } },
      ],
    })
      .populate('users', '-password')
      .populate('latestMessage');

    isChat = await User.populate(isChat, {
      path: 'latestMessage.sender',
      select: 'name avatar email status',
    });

    if (isChat.length > 0) {
      res.send(isChat[0]);
    } else {
      // Create new chat
      const chatData = {
        chatName: 'sender',
        isGroupChat: false,
        users: [req.user._id, userId],
      };

      const createdChat = await Chat.create(chatData);
      const fullChat = await Chat.findOne({ _id: createdChat._id }).populate(
        'users',
        '-password'
      );
      res.status(200).json(fullChat);
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Fetch all chats for a user
// @route   GET /api/chats
// @access  Private
export const fetchChats = async (req, res) => {
  try {
    let chats = await Chat.find({ users: { $elemMatch: { $eq: req.user._id } } })
      .populate('users', '-password')
      .populate('groupAdmin', '-password')
      .populate('latestMessage')
      .sort({ updatedAt: -1 });

    chats = await User.populate(chats, {
      path: 'latestMessage.sender',
      select: 'name avatar email status',
    });

    res.status(200).json(chats);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create a Group Chat
// @route   POST /api/chats/group
// @access  Private
export const createGroupChat = async (req, res) => {
  if (!req.body.users || !req.body.name) {
    return res.status(400).send({ message: 'Please fill all the fields' });
  }

  let users = JSON.parse(req.body.users);

  if (users.length < 2) {
    return res
      .status(400)
      .send({ message: 'More than 2 users are required to form a group chat' });
  }

  // Add the current user to the group
  users.push(req.user);

  try {
    const groupChat = await Chat.create({
      chatName: req.body.name,
      users: users,
      isGroupChat: true,
      groupAdmin: req.user,
    });

    const fullGroupChat = await Chat.findOne({ _id: groupChat._id })
      .populate('users', '-password')
      .populate('groupAdmin', '-password');

    res.status(200).json(fullGroupChat);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Send a Message (direct chat, group chat, or meeting room)
// @route   POST /api/messages
// @access  Private
export const sendMessage = async (req, res) => {
  const { text, chatId, meetingId, chatType } = req.body;

  if (!text && !req.body.attachmentIds) {
    return res.status(400).json({ message: 'Invalid data passed into request' });
  }

  const attachmentIds = req.body.attachmentIds ? JSON.parse(req.body.attachmentIds) : [];

  const newMessage = {
    sender: req.user._id,
    text: text || '',
    chatType: chatType || 'direct',
    attachments: attachmentIds,
  };

  if (chatType === 'meeting') {
    newMessage.meetingId = meetingId;
  } else {
    newMessage.chat = chatId;
  }

  try {
    let message = await Message.create(newMessage);

    message = await message.populate('sender', 'name avatar email');
    message = await message.populate('attachments');

    if (chatType !== 'meeting') {
      message = await message.populate('chat');
      message = await User.populate(message, {
        path: 'chat.users',
        select: 'name avatar email status',
      });

      // Update latest message in Chat model
      await Chat.findByIdAndUpdate(chatId, { latestMessage: message });
    }

    res.json(message);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all messages for a specific chat or meeting room
// @route   GET /api/messages/:id
// @access  Private
export const fetchMessages = async (req, res) => {
  const { id } = req.params;
  const { type } = req.query; // 'chat' or 'meeting'

  try {
    let query = {};
    if (type === 'meeting') {
      query = { meetingId: id, chatType: 'meeting' };
    } else {
      query = { chat: id };
    }

    const messages = await Message.find(query)
      .populate('sender', 'name avatar email')
      .populate('attachments')
      .sort({ createdAt: 1 });

    res.json(messages);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Mark all messages in a chat as read
// @route   PUT /api/messages/:chatId/read
// @access  Private
export const markMessagesAsRead = async (req, res) => {
  const { chatId } = req.params;

  try {
    await Message.updateMany(
      { chat: chatId, readBy: { $ne: req.user._id } },
      { $addToSet: { readBy: req.user._id } }
    );
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
