import Conversation from "../models/Conversation.js";
import Message from "../models/Message.js";
import {
  emitNewMessage,
  updateConversationAfterCreateMessage,
} from "../utils/messageHelper.js";
import { io } from "../socket/index.js";

export const sendDirectMessage = async (req, res) => {
  try {
    const { recipientId, content, conversationId } = req.body;
    const senderId = req.user._id;

    let conversation;

    if (!content) {
      return res.status(400).json({ message: "Thiếu nội dung" });
    }

    if (conversationId) {
      conversation = await Conversation.findById(conversationId);
    }

    if (!conversation) {
      conversation = await Conversation.create({
        type: "direct",
        participants: [
          { userId: senderId, joinedAt: new Date() },
          { userId: recipientId, joinedAt: new Date() },
        ],
        lastMessageAt: new Date(),
        unreadCounts: new Map(),
      });
    }

    const message = await Message.create({
      conversationId: conversation._id,
      senderId,
      content,
    });

    updateConversationAfterCreateMessage(conversation, message, senderId);

    // Re-show conversation for participants who had soft-deleted it (new messages should be visible)
    if (conversation.deletedBy && conversation.deletedBy.length > 0) {
      conversation.deletedBy = [];
    }

    await conversation.save();

    emitNewMessage(io, conversation, message);

    return res.status(201).json({ message });
  } catch (error) {
    console.error("Lỗi xảy ra khi gửi tin nhắn trực tiếp", error);
    return res.status(500).json({ message: "Lỗi hệ thống" });
  }
};

export const sendGroupMessage = async (req, res) => {
  try {
    const { conversationId, content } = req.body;
    const senderId = req.user._id;
    const conversation = req.conversation;

    if (!content) {
      return res.status(400).json("Thiếu nội dung");
    }

    const message = await Message.create({
      conversationId,
      senderId,
      content,
    });

    updateConversationAfterCreateMessage(conversation, message, senderId);

    // Re-show conversation for participants who had soft-deleted it (new messages should be visible)
    if (conversation.deletedBy && conversation.deletedBy.length > 0) {
      conversation.deletedBy = [];
    }

    await conversation.save();
    emitNewMessage(io, conversation, message);

    return res.status(201).json({ message });
  } catch (error) {
    console.error("Lỗi xảy ra khi gửi tin nhắn nhóm", error);
    return res.status(500).json({ message: "Lỗi hệ thống" });
  }
};

export const recallMessage = async (req, res) => {
  try {
    const { messageId } = req.params;
    const userId = req.user._id.toString();

    const message = await Message.findById(messageId);

    if (!message) {
      return res.status(404).json({ message: "Không tìm thấy tin nhắn" });
    }

    if (message.senderId.toString() !== userId) {
      return res.status(403).json({ message: "Bạn chỉ có thể thu hồi tin nhắn của chính mình" });
    }

    const conversationId = message.conversationId;
    await Message.findByIdAndDelete(messageId);

    // Update lastMessage of the conversation if needed
    const conversation = await Conversation.findById(conversationId);
    if (conversation && conversation.lastMessage && conversation.lastMessage._id === messageId.toString()) {
      const lastMessage = await Message.findOne({ conversationId }).sort({ createdAt: -1 });
      
      if (lastMessage) {
        conversation.lastMessage = {
          _id: lastMessage._id.toString(),
          content: lastMessage.content,
          senderId: lastMessage.senderId,
          createdAt: lastMessage.createdAt,
        };
      } else {
        conversation.lastMessage = null;
      }
      await conversation.save();
    }

    // Notify others
    io.to(conversationId.toString()).emit("message-recalled", {
      messageId,
      conversationId: conversationId.toString(),
      newLastMessage: conversation ? conversation.lastMessage : null
    });

    return res.status(200).json({ message: "Thu hồi tin nhắn thành công" });
  } catch (error) {
    console.error("Lỗi khi thu hồi tin nhắn", error);
    return res.status(500).json({ message: "Lỗi hệ thống" });
  }
};

export const deleteMessage = async (req, res) => {
  try {
    const { messageId } = req.params;
    const userId = req.user._id;

    const message = await Message.findById(messageId);

    if (!message) {
      return res.status(404).json({ message: "Không tìm thấy tin nhắn" });
    }

    // Soft delete for the requesting user
    await Message.findByIdAndUpdate(messageId, {
      $addToSet: { deletedBy: userId }
    });

    return res.status(200).json({ message: "Xóa tin nhắn thành công" });
  } catch (error) {
    console.error("Lỗi khi xóa tin nhắn", error);
    return res.status(500).json({ message: "Lỗi hệ thống" });
  }
};

export const reactToMessage = async (req, res) => {
  try {
    const { messageId } = req.params;
    const { emoji } = req.body;
    const userId = req.user._id;

    if (!emoji) {
      return res.status(400).json({ message: "Thiếu emoji" });
    }

    const message = await Message.findById(messageId);

    if (!message) {
      return res.status(404).json({ message: "Không tìm thấy tin nhắn" });
    }

    const existingReactionIndex = message.reactions.findIndex(
      (r) => r.userId.toString() === userId.toString()
    );

    if (existingReactionIndex !== -1) {
      // Toggle reaction (Remove if same, update if different)
      if (message.reactions[existingReactionIndex].emoji === emoji) {
        message.reactions.splice(existingReactionIndex, 1);
      } else {
        message.reactions[existingReactionIndex].emoji = emoji;
      }
    } else {
      // Add new reaction
      message.reactions.push({ userId, emoji });
    }

    await message.save();

    await message.populate("reactions.userId", "displayName avatarUrl");

    io.to(message.conversationId.toString()).emit("message-reaction", {
      messageId,
      reactions: message.reactions,
    });

    return res.status(200).json({ 
      message: "Thả cảm xúc thành công",
      reactions: message.reactions
    });
  } catch (error) {
    console.error("Lỗi khi thả cảm xúc", error);
    return res.status(500).json({ message: "Lỗi hệ thống" });
  }
};
