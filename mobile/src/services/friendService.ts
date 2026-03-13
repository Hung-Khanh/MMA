import api from './api';

export const friendService = {
  searchByUsername: async (username: string) => {
    const res = await api.get(`/users/search?username=${username}`);
    return res.data.user;
  },

  sendFriendRequest: async (to: string, message?: string) => {
    const res = await api.post('/friends/requests', { to, message });
    return res.data.message;
  },

  getAllFriendRequests: async () => {
    const res = await api.get('/friends/requests');
    return res.data;
  },

  acceptRequest: async (requestId: string) => {
    const res = await api.post(`/friends/requests/${requestId}/accept`);
    return res.data;
  },

  declineRequest: async (requestId: string) => {
    await api.post(`/friends/requests/${requestId}/decline`);
  },

  getFriendList: async () => {
    const res = await api.get('/friends');
    return res.data.friends;
  },

  unfriend: async (friendId: string) => {
    const res = await api.delete(`/friends/${friendId}`);
    return res.data;
  },

  setNickname: async (friendId: string, nickname: string) => {
    const res = await api.put(`/friends/${friendId}/nickname`, { nickname });
    return res.data;
  },
};
