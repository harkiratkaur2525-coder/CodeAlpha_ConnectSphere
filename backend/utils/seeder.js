import mongoose from 'mongoose';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import Meeting from '../models/Meeting.js';
import Chat from '../models/Chat.js';
import Message from '../models/Message.js';
import Notification from '../models/Notification.js';
import File from '../models/File.js';
import Whiteboard from '../models/Whiteboard.js';

dotenv.config();

const users = [
  {
    name: 'Admin Manager',
    email: 'admin@connectsphere.com',
    password: 'password123',
    role: 'admin',
    avatar: 'https://ui-avatars.com/api/?name=Admin+Manager&background=FF5733&color=fff&size=128',
  },
  {
    name: 'Jane Doe',
    email: 'jane@connectsphere.com',
    password: 'password123',
    role: 'user',
    avatar: 'https://ui-avatars.com/api/?name=Jane+Doe&background=33FF57&color=fff&size=128',
  },
  {
    name: 'John Smith',
    email: 'john@connectsphere.com',
    password: 'password123',
    role: 'user',
    avatar: 'https://ui-avatars.com/api/?name=John+Smith&background=3357FF&color=fff&size=128',
  },
  {
    name: 'Sarah Connor',
    email: 'sarah@connectsphere.com',
    password: 'password123',
    role: 'user',
    avatar: 'https://ui-avatars.com/api/?name=Sarah+Connor&background=F333FF&color=fff&size=128',
  },
];

const seedData = async () => {
  const dbUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/connectsphere';

  try {
    await mongoose.connect(dbUri);
    console.log('Database connected for seeding...');

    // Clear existing collections
    await User.deleteMany();
    await Meeting.deleteMany();
    await Chat.deleteMany();
    await Message.deleteMany();
    await Notification.deleteMany();
    await File.deleteMany();
    await Whiteboard.deleteMany();
    console.log('Database collections cleared.');

    // 1. Seed Users (pre-saving hashes passwords via schema pre-save)
    const createdUsers = await User.create(users);
    console.log(`Seeded ${createdUsers.length} users successfully.`);

    const adminUser = createdUsers[0];
    const janeUser = createdUsers[1];
    const johnUser = createdUsers[2];
    const sarahUser = createdUsers[3];

    // 2. Seed Meetings
    const sampleMeetings = [
      {
        title: 'Weekly Sync & Syncing Issues',
        meetingId: 'wkl-sync-now',
        password: '123',
        host: adminUser._id,
        participants: [janeUser._id, johnUser._id],
        status: 'active',
        startTime: new Date(),
      },
      {
        title: 'CodeAlpha Internship Progress Review',
        meetingId: 'cod-alph-rev',
        password: 'password',
        host: janeUser._id,
        participants: [johnUser._id, sarahUser._id],
        status: 'scheduled',
        scheduledAt: new Date(Date.now() + 24 * 60 * 60 * 1000), // Tomorrow
      },
      {
        title: 'WebRTC Mesh Architecture Discussion',
        meetingId: 'rtc-msh-arch',
        password: '',
        host: johnUser._id,
        participants: [adminUser._id, janeUser._id, sarahUser._id],
        status: 'completed',
        startTime: new Date(Date.now() - 3 * 60 * 60 * 1000),
        endTime: new Date(Date.now() - 2.5 * 60 * 60 * 1000),
      },
    ];

    const seededMeetings = await Meeting.insertMany(sampleMeetings);
    console.log(`Seeded ${seededMeetings.length} meetings successfully.`);

    // 3. Seed Direct Chat Rooms
    const directChat1 = await Chat.create({
      chatName: 'Jane & John',
      isGroupChat: false,
      users: [janeUser._id, johnUser._id],
    });

    const groupChat1 = await Chat.create({
      chatName: 'CodeAlpha Core Team',
      isGroupChat: true,
      users: [adminUser._id, janeUser._id, johnUser._id, sarahUser._id],
      groupAdmin: adminUser._id,
    });

    console.log('Seeded chat channels successfully.');

    // 4. Seed Chat Messages
    const janeJohnMessages = [
      {
        sender: janeUser._id,
        text: 'Hey John, are you available for the WebRTC testing session later today?',
        chat: directChat1._id,
        chatType: 'direct',
        readBy: [johnUser._id],
      },
      {
        sender: johnUser._id,
        text: 'Hi Jane! Yes, definitely. I just finished setting up the local signaling routes.',
        chat: directChat1._id,
        chatType: 'direct',
        readBy: [janeUser._id],
      },
      {
        sender: janeUser._id,
        text: 'Perfect. Let\'s coordinate on the whiteboard sync as well.',
        chat: directChat1._id,
        chatType: 'direct',
        readBy: [],
      },
    ];

    const groupMessages = [
      {
        sender: adminUser._id,
        text: 'Welcome everyone to the ConnectSphere platform space!',
        chat: groupChat1._id,
        chatType: 'group',
        readBy: [janeUser._id, johnUser._id, sarahUser._id],
      },
      {
        sender: sarahUser._id,
        text: 'Hi everyone! Excited to begin testing the high-fidelity UI.',
        chat: groupChat1._id,
        chatType: 'group',
        readBy: [adminUser._id, janeUser._id, johnUser._id],
      },
    ];

    const seededMessages = await Message.insertMany([...janeJohnMessages, ...groupMessages]);
    console.log(`Seeded ${seededMessages.length} messages successfully.`);

    // Set latest messages in chats
    directChat1.latestMessage = seededMessages[2]._id;
    await directChat1.save();

    groupChat1.latestMessage = seededMessages[4]._id;
    await groupChat1.save();

    // 5. Seed Notifications
    const sampleNotifications = [
      {
        recipient: janeUser._id,
        sender: adminUser._id,
        type: 'invite',
        title: 'Meeting invitation',
        message: 'Admin Manager invited you to "Weekly Sync & Syncing Issues"',
        link: '/meeting/wkl-sync-now',
      },
      {
        recipient: johnUser._id,
        sender: janeUser._id,
        type: 'chat',
        title: 'New Message',
        message: 'Jane Doe sent: "Perfect. Let\'s coordinate on the whiteboard sync as well."',
        link: `/chat/${directChat1._id}`,
      },
    ];

    await Notification.insertMany(sampleNotifications);
    console.log('Seeded notifications successfully.');

    console.log('Database seeding completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error(`Error seeding database: ${error.message}`);
    process.exit(1);
  }
};

seedData();
