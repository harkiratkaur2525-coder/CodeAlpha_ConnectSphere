import mongoose from 'mongoose';

const meetingSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Please provide a meeting title'],
      trim: true,
    },
    meetingId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    password: {
      type: String,
      default: '',
    },
    host: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    participants: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
    status: {
      type: String,
      enum: ['scheduled', 'active', 'completed'],
      default: 'scheduled',
    },
    startTime: {
      type: Date,
    },
    endTime: {
      type: Date,
    },
    scheduledAt: {
      type: Date,
      default: Date.now,
    },
    maxParticipants: {
      type: Number,
      default: 50,
    },
    isLocked: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

const Meeting = mongoose.model('Meeting', meetingSchema);
export default Meeting;
