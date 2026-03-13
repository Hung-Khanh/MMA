import { create } from 'zustand';
import { friendService } from '../services/friendService';

export interface Friend {
  _id: string;
  username: string;
  displayName: string;
  avatarUrl?: string;
  nicknames?: Record<string, string>;
}

export interface FriendRequest {
  _id: string;
  from?: { _id: string; username: string; displayName: string; avatarUrl?: string };
  to?: { _id: string; username: string; displayName: string; avatarUrl?: string };
  message?: string;
  createdAt: string;
}

interface FriendState {
  friends: Friend[];
  receivedList: FriendRequest[];
  sentList: FriendRequest[];
  loading: boolean;

  getFriends: () => Promise<void>;
  getAllFriendRequests: () => Promise<void>;
  addFriend: (to: string, message?: string) => Promise<string>;
  acceptRequest: (requestId: string) => Promise<void>;
  declineRequest: (requestId: string) => Promise<void>;
  unfriend: (friendId: string) => Promise<void>;
  setNickname: (friendId: string, nickname: string) => Promise<void>;
  searchByUsername: (username: string) => Promise<any>;
}

export const useFriendStore = create<FriendState>((set) => ({
  friends: [],
  receivedList: [],
  sentList: [],
  loading: false,

  getFriends: async () => {
    set({ loading: true });
    try {
      const friends = await friendService.getFriendList();
      set({ friends });
    } finally {
      set({ loading: false });
    }
  },

  getAllFriendRequests: async () => {
    set({ loading: true });
    try {
      const { sent, received } = await friendService.getAllFriendRequests();
      set({ sentList: sent, receivedList: received });
    } finally {
      set({ loading: false });
    }
  },

  addFriend: async (to, message) => {
    try {
      const msg = await friendService.sendFriendRequest(to, message);
      await useFriendStore.getState().getAllFriendRequests();
      return msg;
    } catch {
      return 'Không thể gửi lời mời kết bạn';
    }
  },

  acceptRequest: async (requestId) => {
    await friendService.acceptRequest(requestId);
    set((state) => ({
      receivedList: state.receivedList.filter((r) => r._id !== requestId),
    }));
    await useFriendStore.getState().getFriends();
  },

  declineRequest: async (requestId) => {
    await friendService.declineRequest(requestId);
    set((state) => ({
      receivedList: state.receivedList.filter((r) => r._id !== requestId),
    }));
  },

  unfriend: async (friendId) => {
    await friendService.unfriend(friendId);
    set((state) => ({
      friends: state.friends.filter((f) => f._id !== friendId),
    }));
    await useFriendStore.getState().getFriends();
  },

  setNickname: async (friendId, nickname) => {
    const { nicknames } = await friendService.setNickname(friendId, nickname);
    set((state) => ({
      friends: state.friends.map((f) =>
        f._id === friendId ? { ...f, nicknames } : f
      ),
    }));
  },

  searchByUsername: async (username) => {
    return await friendService.searchByUsername(username);
  },
}));
