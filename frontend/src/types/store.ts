import type { Socket } from "socket.io-client";
import type { Conversation, Message } from "./chat";
import type { Friend, FriendRequest, User } from "./user";

export interface AuthState {
  accessToken: string | null;
  user: User | null;
  loading: boolean;

  setAccessToken: (accessToken: string) => void;
  setUser: (user: User) => void;
  clearState: () => void;
  signUp: (
    username: string,
    password: string,
    email: string,
    firstName: string,
    lastName: string
  ) => Promise<void>;
  signIn: (username: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  fetchMe: () => Promise<void>;
  refresh: () => Promise<void>;
}

export interface ThemeState {
  isDark: boolean;
  toggleTheme: () => void;
  setTheme: (dark: boolean) => void;
}

export interface ChatState {
  conversations: Conversation[];
  messages: Record<
    string,
    {
      items: Message[];
      hasMore: boolean; // infinite-scroll
      nextCursor?: string | null; // phân trang
    }
  >;
  activeConversationId: string | null;
  convoLoading: boolean;
  messageLoading: boolean;
  loading: boolean;
  reset: () => void;

  setActiveConversation: (id: string | null) => void;
  fetchConversations: () => Promise<void>;
  fetchMessages: (conversationId?: string) => Promise<void>;
  sendDirectMessage: (
    recipientId: string,
    content: string,
    imgUrl?: string
  ) => Promise<void>;
  sendGroupMessage: (
    conversationId: string,
    content: string,
    imgUrl?: string
  ) => Promise<void>;
  // add message
  addMessage: (message: Message) => Promise<void>;
  // update convo
  updateConversation: (conversation: Partial<Conversation> & { _id: string }) => void;
  markAsSeen: () => Promise<void>;
  addConvo: (convo: Conversation) => void;
  createConversation: (
    type: "group" | "direct",
    name: string,
    memberIds: string[]
  ) => Promise<void>;
  deleteConversation: (conversationId: string) => Promise<void>;
  deleteMessage: (messageId: string, conversationId: string) => Promise<void>;
  reactToMessage: (messageId: string, conversationId: string, emoji: string) => Promise<void>;
  recallMessage: (messageId: string, conversationId: string) => Promise<void>;
  updateGroupInfo: (
    conversationId: string,
    data: { name?: string; avatarUrl?: string | null; description?: string | null }
  ) => Promise<void>;
  uploadGroupAvatar: (conversationId: string, formData: FormData) => Promise<void>;
  leaveGroup: (conversationId: string) => Promise<void>;

  isGroupProfileOpen: boolean;
  setIsGroupProfileOpen: (isOpen: boolean) => void;
}

export interface SocketState {
  socket: Socket | null;
  onlineUsers: string[];
  connectSocket: () => void;
  disconnectSocket: () => void;
}

export interface FriendState {
  friends: Friend[];
  loading: boolean;
  receivedList: FriendRequest[];
  sentList: FriendRequest[];
  searchByUsername: (username: string) => Promise<User | null>;
  addFriend: (to: string, message?: string) => Promise<string>;
  getAllFriendRequests: () => Promise<void>;
  acceptRequest: (requestId: string) => Promise<void>;
  declineRequest: (requestId: string) => Promise<void>;
  getFriends: () => Promise<void>;
  unfriend: (friendId: string) => Promise<void>;
  setNickname: (friendId: string, nickname: string) => Promise<void>;
}

export interface UserState {
  selectedUserProfile: User | null;
  isProfileLoading: boolean;
  isFriendProfileOpen: boolean;
  updateAvatarUrl: (formData: FormData) => Promise<void>;
  updateProfile: (data: { displayName?: string; bio?: string; phone?: string }) => Promise<void>;
  fetchUserProfile: (userId: string) => Promise<void>;
  clearSelectedProfile: () => void;
  setIsFriendProfileOpen: (open: boolean) => void;
}
