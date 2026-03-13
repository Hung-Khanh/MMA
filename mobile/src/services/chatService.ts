import api from './api';

export const chatService = {
  fetchConversations: async () => {
    const res = await api.get('/conversations');
    return res.data;
  },

  fetchMessages: async (conversationId: string, cursor?: string | null) => {
    const params = new URLSearchParams({ limit: '50' });
    if (cursor) params.append('cursor', cursor);
    const res = await api.get(`/conversations/${conversationId}/messages?${params.toString()}`);
    return { messages: res.data.messages, cursor: res.data.nextCursor };
  },

  sendDirectMessage: async (recipientId: string, content: string, conversationId?: string) => {
    const res = await api.post('/messages/direct', { recipientId, content, conversationId });
    return res.data.message;
  },

  sendGroupMessage: async (conversationId: string, content: string) => {
    const res = await api.post('/messages/group', { conversationId, content });
    return res.data.message;
  },

  markAsSeen: async (conversationId: string) => {
    const res = await api.patch(`/conversations/${conversationId}/seen`);
    return res.data;
  },

  createConversation: async (type: 'direct' | 'group', name: string, memberIds: string[]) => {
    const res = await api.post('/conversations', { type, name, memberIds });
    return res.data.conversation;
  },

  deleteConversation: async (conversationId: string) => {
    const res = await api.delete(`/conversations/${conversationId}`);
    return res.data;
  },

  deleteMessage: async (messageId: string) => {
    const res = await api.delete(`/messages/${messageId}`);
    return res.data;
  },

  recallMessage: async (messageId: string) => {
    const res = await api.post(`/messages/${messageId}/recall`);
    return res.data;
  },

  reactToMessage: async (messageId: string, emoji: string) => {
    const res = await api.post(`/messages/${messageId}/reactions`, { emoji });
    return res.data;
  },

  updateGroupInfo: async (conversationId: string, data: { name?: string; description?: string | null; avatarUrl?: string | null }) => {
    const res = await api.put(`/conversations/${conversationId}/group`, data);
    return res.data.conversation;
  },

  leaveGroup: async (conversationId: string) => {
    const res = await api.post(`/conversations/${conversationId}/leave`);
    return res.data;
  },

  addMembers: async (conversationId: string, memberIds: string[]) => {
    const res = await api.post(`/conversations/${conversationId}/members`, { memberIds });
    return res.data;
  },
};
