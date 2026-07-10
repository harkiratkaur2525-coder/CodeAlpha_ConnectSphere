import mongoose from 'mongoose';

const whiteboardSchema = new mongoose.Schema(
  {
    meetingId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    elements: {
      type: String, // Stored as a JSON string for flexibility
      default: '[]',
    },
    history: {
      type: Array,
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

const Whiteboard = mongoose.model('Whiteboard', whiteboardSchema);
export default Whiteboard;
