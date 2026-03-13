import { create } from 'zustand';
import { io, Socket } from 'socket.io-client';
import { useAuthStore } from './useAuthStore';
import { useChatStore } from './useChatStore';

const SOCKET_URL = process.env.EXPO_PUBLIC_SOCKET_URL || 'http://10.0.2.2:5001';

interface SocketState {
  socket: Socket | null;
  onlineUsers: string[];
  connectSocket: () => void;
  disconnectSocket: () => void;
}

export const useSocketStore = create<SocketState>((set, get) => ({
  socket: null,
  onlineUsers: [],

  connectSocket: () => {
    const { accessToken } = useAuthStore.getState();
    const { socket } = get();
    if (socket) return;

    const newSocket: Socket = io(SOCKET_URL, {
      auth: { token: accessToken },
      transports: ['websocket'],
    });

    set({ socket: newSocket });

    newSocket.on('online-users', (userIds: string[]) => {
      set({ onlineUsers: userIds });
    });

    newSocket.on('new-message', ({ message, conversation, unreadCounts }: any) => {
      const chatStore = useChatStore.getState();
      chatStore.addMessage(message);

      chatStore.updateConversation({
        _id: conversation._id,
        lastMessage: {
          _id: conversation.lastMessage._id,
          content: conversation.lastMessage.content,
          createdAt: conversation.lastMessage.createdAt,
          sender: { _id: conversation.lastMessage.senderId, displayName: '' },
        },
        lastMessageAt: conversation.lastMessageAt,
        unreadCounts,
      });

      if (chatStore.activeConversationId === message.conversationId) {
        chatStore.markAsSeen();
      }
    });

    newSocket.on('read-message', ({ conversation, lastMessage }: any) => {
      useChatStore.getState().updateConversation({
        _id: conversation._id,
        lastMessage,
        lastMessageAt: conversation.lastMessageAt,
        unreadCounts: conversation.unreadCounts,
        seenBy: conversation.seenBy,
      });
    });

    newSocket.on('new-group', (conversation: any) => {
      useChatStore.getState().addConvo(conversation);
      newSocket.emit('join-conversation', conversation._id);
    });

    newSocket.on('group-updated', (conversation: any) => {
      useChatStore.getState().updateConversation(conversation);
    });

    newSocket.on('member-left', ({ conversation }: any) => {
      useChatStore.getState().updateConversation(conversation);
    });

    newSocket.on('conversation-deleted', (conversationId: string) => {
      useChatStore.setState((state) => ({
        conversations: state.conversations.filter((c) => c._id !== conversationId),
        activeConversationId: state.activeConversationId === conversationId ? null : state.activeConversationId,
      }));
    });

    newSocket.on('message-recalled', ({ messageId, conversationId, newLastMessage }: any) => {
      useChatStore.setState((state) => {
        const convoItems = state.messages[conversationId]?.items ?? [];
        const updated = { ...state.conversations.find((c) => c._id === conversationId) };
        if (updated) updated.lastMessage = newLastMessage;
        return {
          messages: {
            ...state.messages,
            [conversationId]: {
              ...state.messages[conversationId],
              items: convoItems.filter((m) => m._id !== messageId),
            },
          },
          conversations: state.conversations.map((c) =>
            c._id === conversationId ? { ...c, lastMessage: newLastMessage } : c
          ),
        };
      });
    });

    newSocket.on('message-reaction', ({ messageId, reactions }: any) => {
      useChatStore.setState((prev) => {
        const convoId = Object.keys(prev.messages).find(
          (id) => prev.messages[id]?.items?.some((m) => m._id === messageId)
        );
        if (!convoId) return prev;
        return {
          messages: {
            ...prev.messages,
            [convoId]: {
              ...prev.messages[convoId],
              items: (prev.messages[convoId]?.items ?? []).map((m) =>
                m._id === messageId ? { ...m, reactions } : m
              ),
            },
          },
        };
      });
    });

    newSocket.on('friend-request-accepted', () => {
      import('./useFriendStore').then(({ useFriendStore }) => {
        useFriendStore.getState().getFriends();
      });
    });

    newSocket.on('friend-request-received', () => {
      import('./useFriendStore').then(({ useFriendStore }) => {
        useFriendStore.getState().getAllFriendRequests();
      });
    });

    newSocket.on('friend-removed', () => {
      import('./useFriendStore').then(({ useFriendStore }) => {
        useFriendStore.getState().getFriends();
      });
    });
  },

  disconnectSocket: () => {
    const { socket } = get();
    if (socket) {
      socket.disconnect();
      set({ socket: null });
    }
  },
}));
