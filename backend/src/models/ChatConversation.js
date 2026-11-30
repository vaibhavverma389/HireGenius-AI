const mongoose = require('mongoose');

const messageItemSchema = new mongoose.Schema({
  sender: {
    type: String,
    enum: ['user', 'assistant'],
    required: true,
  },
  text: {
    type: String,
    required: true,
  },
  timestamp: {
    type: Date,
    default: Date.now,
  },
});

const chatConversationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    title: {
      type: String,
      default: 'Career Guidance Consultation',
      trim: true,
    },
    category: {
      type: String,
      enum: ['Career Guidance', 'Skill Roadmap', 'Resume Advice', 'Interview Coaching'],
      default: 'Career Guidance',
    },
    messages: [messageItemSchema],
    lastMessageAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

chatConversationSchema.index({ user: 1, lastMessageAt: -1 });

const ChatConversation = mongoose.model('ChatConversation', chatConversationSchema);
module.exports = ChatConversation;
