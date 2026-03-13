import { create } from 'zustand';
import { chatService } from '../services/chatService';
import { useAuthStore } from './useAuthStore';
import { useSocketStore } from './useSocketStore';

export interface Participant {
  _id: string;
  displayName: string;
  avatarUrl?: string | null;
  joinedAt: string;
}

export interface Group {
  name: string;
  createdBy: string;
  avatarUrl?: string | null;
  description?: string | null;
}

export interface Message {
  _id: string;
  conversationId: string;
  senderId: string;
  content: string | null;
  imgUrl?: string | null;
  createdAt: string;
  isOwn?: boolean;
  reactions?: { userId: Participant; emoji: string }[];
}

export interface Conversation {
  _id: string;
  type: 'direct' | 'group';
  group?: Group;
  participants: Participant[];
  lastMessageAt?: string;
  lastMessage?: {
    _id: string;
    content: string;
    createdAt: string;
    sender?: { _id: string; displayName: string };
  } | null;
  unreadCounts: Record<string, number>;
  seenBy?: { _id: string }[];
  createdAt: string;
  updatedAt: string;
}

interface MessagesMap {
  [convoId: string]: { items: Message[]; hasMore: boolean; nextCursor?: string | null };
}

interface ChatState {
  conversations: Conversation[];
  messages: MessagesMap;
  activeConversationId: string | null;
  convoLoading: boolean;
  messageLoading: boolean;

  setActiveConversation: (id: string | null) => void;
  fetchConversations: () => Promise<void>;
  fetchMessages: (conversationId?: string) => Promise<void>;
  addMessage: (message: Message) => void;
  updateConversation: (convo: Partial<Conversation> & { _id: string }) => void;
  addConvo: (convo: Conversation) => void;
  markAsSeen: () => Promise<void>;
  sendDirectMessage: (recipientId: string, content: string) => Promise<void>;
  sendGroupMessage: (conversationId: string, content: string) => Promise<void>;
  deleteConversation: (conversationId: string) => Promise<void>;
  recallMessage: (messageId: string, conversationId: string) => Promise<void>;
  deleteMessage: (messageId: string, conversationId: string) => Promise<void>;
  updateGroupInfo: (conversationId: string, data: { name?: string; description?: string | null }) => Promise<void>;
  leaveGroup: (conversationId: string) => Promise<void>;
  createConversation: (type: 'direct' | 'group', name: string, memberIds: string[]) => Promise<void>;
  addMembers: (conversationId: string, memberIds: string[]) => Promise<void>;
  reactToMessage: (messageId: string, conversationId: string, emoji: string) => Promise<void>;
  reset: () => void;
}

export const useChatStore = create<ChatState>((set, get) => ({
  conversations: [],
  messages: {},
  activeConversationId: null,
  convoLoading: false,
  messageLoading: false,

  reset: () => set({ conversations: [], messages: {}, activeConversationId: null }),

  setActiveConversation: (id) => set({ activeConversationId: id }),

  fetchConversations: async () => {
    set({ convoLoading: true });
    try {
      const { conversations } = await chatService.fetchConversations();
      set({ conversations });
    } finally {
      set({ convoLoading: false });
    }
  },

  fetchMessages: async (conversationId) => {
    const { activeConversationId, messages } = get();
    const { user } = useAuthStore.getState();
    const convoId = conversationId ?? activeConversationId;
    if (!convoId) return;

    const current = messages[convoId];
    const nextCursor = current?.nextCursor === undefined ? '' : current.nextCursor;
    if (nextCursor === null) return;

    set({ messageLoading: true });
    try {
      const { messages: fetched, cursor } = await chatService.fetchMessages(convoId, nextCursor);
      const processed: Message[] = fetched.map((m: Message) => ({ ...m, isOwn: m.senderId === user?._id }));

      set((state) => {
        const prev = state.messages[convoId]?.items ?? [];
        const merged = prev.length > 0 ? [...processed, ...prev] : processed;
        return {
          messages: {
            ...state.messages,
            [convoId]: { items: merged, hasMore: !!cursor, nextCursor: cursor ?? null },
          },
        };
      });
    } finally {
      set({ messageLoading: false });
    }
  },

  addMessage: (message) => {
    const { user } = useAuthStore.getState();
    message.isOwn = message.senderId === user?._id;
    const convoId = message.conversationId;

    set((state) => {
      const prev = state.messages[convoId]?.items ?? [];
      if (prev.some((m) => m._id === message._id)) return state;
      return {
        messages: {
          ...state.messages,
          [convoId]: {
            ...state.messages[convoId],
            items: [...prev, message],
            hasMore: state.messages[convoId]?.hasMore ?? false,
          },
        },
      };
    });
  },

  updateConversation: (convo) => {
    set((state) => ({
      conversations: state.conversations.map((c) =>
        c._id === convo._id ? { ...c, ...convo } : c
      ),
    }));
  },

  addConvo: (convo) => {
    set((state) => {
      const exists = state.conversations.some((c) => c._id === convo._id);
      return {
        conversations: exists ? state.conversations : [convo, ...state.conversations],
        activeConversationId: convo._id,
      };
    });
  },

  markAsSeen: async () => {
    const { activeConversationId, conversations } = get();
    const { user } = useAuthStore.getState();
    if (!activeConversationId || !user) return;

    const convo = conversations.find((c) => c._id === activeConversationId);
    if (!convo || (convo.unreadCounts?.[user._id] ?? 0) === 0) return;

    await chatService.markAsSeen(activeConversationId);
    set((state) => ({
      conversations: state.conversations.map((c) =>
        c._id === activeConversationId
          ? { ...c, unreadCounts: { ...c.unreadCounts, [user._id]: 0 } }
          : c
      ),
    }));
  },

  sendDirectMessage: async (recipientId, content) => {
    // Optimistic UI update
    const { user } = useAuthStore.getState();
    const { activeConversationId } = get();
    if (activeConversationId) {
      const tempId = Date.now().toString();
      const optimisticMsg: Message = {
        _id: tempId,
        conversationId: activeConversationId,
        senderId: user?._id ?? '',
        content,
        createdAt: new Date().toISOString(),
        isOwn: true,
      };
      get().addMessage(optimisticMsg);
    }

    try {
      await chatService.sendDirectMessage(recipientId, content, activeConversationId ?? undefined);
    } catch {
      // rollback manually if needed
    }
  },

  sendGroupMessage: async (conversationId, content) => {
    // Optimistic UI update
    const { user } = useAuthStore.getState();
    const tempId = Date.now().toString();
    const optimisticMsg: Message = {
      _id: tempId,
      conversationId,
      senderId: user?._id ?? '',
      content,
      createdAt: new Date().toISOString(),
      isOwn: true,
    };
    get().addMessage(optimisticMsg);
    
    try {
      await chatService.sendGroupMessage(conversationId, content);
    } catch {
      // In a real app we'd remove optimisticMsg here
    }
  },

  deleteConversation: async (conversationId) => {
    await chatService.deleteConversation(conversationId);
    set((state) => ({
      conversations: state.conversations.filter((c) => c._id !== conversationId),
      activeConversationId: state.activeConversationId === conversationId ? null : state.activeConversationId,
    }));
  },

  recallMessage: async (messageId, conversationId) => {
    await chatService.recallMessage(messageId);
    set((state) => ({
      messages: {
        ...state.messages,
        [conversationId]: {
          ...state.messages[conversationId],
          items: (state.messages[conversationId]?.items ?? []).filter((m) => m._id !== messageId),
        },
      },
    }));
  },

  deleteMessage: async (messageId, conversationId) => {
    await chatService.deleteMessage(messageId);
    set((state) => ({
      messages: {
        ...state.messages,
        [conversationId]: {
          ...state.messages[conversationId],
          items: (state.messages[conversationId]?.items ?? []).filter((m) => m._id !== messageId),
        },
      },
    }));
  },

  updateGroupInfo: async (conversationId, data) => {
    const updated = await chatService.updateGroupInfo(conversationId, data);
    get().updateConversation(updated);
  },

  leaveGroup: async (conversationId) => {
    await chatService.leaveGroup(conversationId);
    set((state) => ({
      conversations: state.conversations.filter((c) => c._id !== conversationId),
      activeConversationId: state.activeConversationId === conversationId ? null : state.activeConversationId,
    }));
  },

  addMembers: async (conversationId, memberIds) => {
    await chatService.addMembers(conversationId, memberIds);
  },

  createConversation: async (type, name, memberIds) => {
    const newConvo = await chatService.createConversation(type, name, memberIds);
    get().addConvo(newConvo);
    useSocketStore.getState().socket?.emit('join-conversation', newConvo._id);
  },

  reactToMessage: async (messageId, conversationId, emoji) => {
    try {
      const updatedMessage = await chatService.reactToMessage(messageId, emoji);
      
      set((state) => {
        const convoMessages = state.messages[conversationId]?.items ?? [];
        return {
          messages: {
            ...state.messages,
            [conversationId]: {
              ...state.messages[conversationId],
              items: convoMessages.map(m => 
                m._id === messageId ? { ...m, reactions: updatedMessage.reactions } : m
              )
            }
          }
        };
      });
    } catch (error) {
      console.error('Failed to react to message:', error);
    }
  },
}));
