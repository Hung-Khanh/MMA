import { userService } from "@/services/userService";
import type { UserState } from "@/types/store";
import { create } from "zustand";
import { useAuthStore } from "./useAuthStore";
import { toast } from "sonner";
import { useChatStore } from "./useChatStore";

export const useUserStore = create<UserState>((set, get) => ({
  selectedUserProfile: null,
  isProfileLoading: false,
  isFriendProfileOpen: false,
  updateAvatarUrl: async (formData) => {
    try {
      const { user, setUser } = useAuthStore.getState();
      const data = await userService.uploadAvatar(formData);

      if (user) {
        setUser({
          ...user,
          avatarUrl: data.avatarUrl,
        });

        useChatStore.getState().fetchConversations();
      }
    } catch (error) {
      console.error("Lỗi khi updateAvatarUrl", error);
      toast.error("Upload avatar không thành công!");
    }
  },
  updateProfile: async (data) => {
    try {
      const updatedUser = await userService.updateProfile(data);
      useAuthStore.getState().setUser(updatedUser);
      toast.success("Cập nhật thông tin thành công!");
    } catch (error) {
      console.error("Lỗi khi cập nhật profile store", error);
      toast.error("Cập nhật thông tin thất bại!");
    }
  },
  fetchUserProfile: async (userId) => {
    set({ isProfileLoading: true });
    try {
      const user = await userService.getUserProfile(userId);
      set({ selectedUserProfile: user });
    } catch (error) {
      console.error("Lỗi khi fetchUserProfile", error);
      toast.error("Không thể lấy thông tin người dùng!");
    } finally {
      set({ isProfileLoading: false });
    }
  },
  clearSelectedProfile: () => set({ selectedUserProfile: null }),
  setIsFriendProfileOpen: (open) => set({ isFriendProfileOpen: open }),
}));
