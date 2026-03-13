import { create } from "zustand";
import { io, type Socket } from "socket.io-client";
import { useAuthStore } from "./useAuthStore";
import type { SocketState } from "@/types/store";
import { useChatStore } from "./useChatStore";

const baseURL = import.meta.env.VITE_SOCKET_URL;

export const useSocketStore = create<SocketState>((set, get) => ({
  socket: null,
  onlineUsers: [],
  connectSocket: () => {
    const accessToken = useAuthStore.getState().accessToken;
    const existingSocket = get().socket;

    if (existingSocket) return; // tránh tạo nhiều socket

    const socket: Socket = io(baseURL, {
      auth: { token: accessToken },
      transports: ["websocket"],
    });

    set({ socket });

    socket.on("connect", () => {
      console.log("Đã kết nối với socket");
    });

    // online users
    socket.on("online-users", (userIds) => {
      set({ onlineUsers: userIds });
    });

    // new message
    socket.on("new-message", ({ message, conversation, unreadCounts }) => {
      useChatStore.getState().addMessage(message);

      const lastMessage = {
        _id: conversation.lastMessage._id,
        content: conversation.lastMessage.content,
        createdAt: conversation.lastMessage.createdAt,
        sender: {
          _id: conversation.lastMessage.senderId,
          displayName: "",
          avatarUrl: null,
        },
      };

      const updatedConversation = {
        ...conversation,
        lastMessage,
        unreadCounts,
      };

      if (useChatStore.getState().activeConversationId === message.conversationId) {
        useChatStore.getState().markAsSeen();
      }

      useChatStore.getState().updateConversation(updatedConversation);
    });

    // read message
    socket.on("read-message", ({ conversation, lastMessage }) => {
      const updated = {
        _id: conversation._id,
        lastMessage,
        lastMessageAt: conversation.lastMessageAt,
        unreadCounts: conversation.unreadCounts,
        seenBy: conversation.seenBy,
      };

      useChatStore.getState().updateConversation(updated);
    });

    // new group chat
    socket.on("new-group", (conversation) => {
      useChatStore.getState().addConvo(conversation);
      socket.emit("join-conversation", conversation._id);
    });

    // message reaction
    socket.on("message-reaction", ({ messageId, reactions }) => {
      const state = useChatStore.getState();
      // find conversation ID containing the message (we iterate because the event doesn't provide it)
      const convoId = Object.keys(state.messages).find(
        (id) => state.messages[id]?.items?.some((m) => m._id === messageId)
      );

      if (convoId) {
        state.reactToMessage(messageId, convoId, ""); // local side will just map the remote reactions
        // Better way is to update directly or emit the updated message, here we manually set state
        useChatStore.setState((prev) => {
          const convoItems = prev.messages[convoId]?.items ?? [];
          return {
            messages: {
              ...prev.messages,
              [convoId]: {
                ...prev.messages[convoId],
                items: convoItems.map((m) =>
                  m._id === messageId ? { ...m, reactions } : m
                ),
              },
            },
          };
        });
      }
    });

    // message recalled
    socket.on("message-recalled", ({ messageId, conversationId, newLastMessage }) => {
      useChatStore.getState().recallMessage(messageId, conversationId);
      
      const convo = useChatStore.getState().conversations.find((c) => c._id === conversationId);
      if (convo) {
        useChatStore.getState().updateConversation({
          ...convo,
          lastMessage: newLastMessage
        });
      }
    });

    // conversation deleted
    socket.on("conversation-deleted", (conversationId) => {
      useChatStore.setState((state) => ({
        conversations: state.conversations.filter((c) => c._id !== conversationId),
        activeConversationId:
          state.activeConversationId === conversationId ? null : state.activeConversationId,
      }));
    });

    // group updated
    socket.on("group-updated", (conversation) => {
      useChatStore.getState().updateConversation(conversation);
    });

    // member left group
    socket.on("member-left", ({ conversationId: _conversationId, userId: _userId, conversation }) => {
      useChatStore.getState().updateConversation(conversation);
    });
  },
  disconnectSocket: () => {
    const socket = get().socket;
    if (socket) {
      socket.disconnect();
      set({ socket: null });
    }
  },
}));
