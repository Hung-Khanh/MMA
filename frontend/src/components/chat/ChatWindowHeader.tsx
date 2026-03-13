import { useChatStore } from "@/stores/useChatStore";
import type { Conversation, Participant } from "@/types/chat";
import { SidebarTrigger } from "../ui/sidebar";
import { useAuthStore } from "@/stores/useAuthStore";
import { useFriendStore } from "@/stores/useFriendStore";
import { Separator } from "../ui/separator";
import UserAvatar from "./UserAvatar";
import StatusBadge from "./StatusBadge";
import GroupChatAvatar from "./GroupChatAvatar";
import { useSocketStore } from "@/stores/useSocketStore";
import { useUserStore } from "@/stores/useUserStore";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import { MoreVertical, Edit2, Camera, LogOut } from "lucide-react";
import { useRef } from "react";

const ChatWindowHeader = ({ chat }: { chat?: Conversation }) => {
  const { conversations, activeConversationId, updateGroupInfo, uploadGroupAvatar, leaveGroup } = useChatStore();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { user } = useAuthStore();
  const { onlineUsers } = useSocketStore();
  const { fetchUserProfile, setIsFriendProfileOpen } = useUserStore();
  let otherUser: Participant | null = null;

  chat = chat ?? conversations.find((c) => c._id === activeConversationId);

  if (!chat) {
    return (
      <header className="md:hidden sticky top-0 z-10 flex items-center gap-2 px-4 py-2 w-full">
        <SidebarTrigger className="-ml-1 text-foreground" />
      </header>
    );
  }

  if (chat.type === "direct") {
    const otherUsers = chat.participants.filter((p) => p._id !== user?._id);
    otherUser = otherUsers.length > 0 ? otherUsers[0] : null;

    if (!user || !otherUser) return;
  }

  const handleAvatarClick = () => {
    if (chat.type === "direct" && otherUser?._id) {
      fetchUserProfile(otherUser._id);
      setIsFriendProfileOpen(true);
    } else if (chat.type === "group") {
      useChatStore.getState().setIsGroupProfileOpen(true);
    }
  };

  // Use nickname set by current user (keyed by current user's _id), fallback to displayName
  const { friends } = useFriendStore();
  const friend = friends.find((f) => f._id === otherUser?._id);
  const derivedDisplayName =
    (user && friend?.nicknames && friend.nicknames[user._id]) ??
    otherUser?.displayName;

  const handleUpdateGroupName = async () => {
    if (!chat?._id) return;
    const newName = window.prompt("Nhập tên nhóm mới:", chat.group?.name);
    if (newName !== null && newName.trim() !== "") {
      await updateGroupInfo(chat._id, { name: newName.trim() });
    }
  };

  const handleUpdateAvatar = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !chat?._id) return;

    const formData = new FormData();
    formData.append("file", file);

    await uploadGroupAvatar(chat._id, formData);
  };

  const handleLeaveGroup = async () => {
    if (!chat?._id) return;
    if (window.confirm("Bạn có chắc muốn rời khỏi nhóm này?")) {
      await leaveGroup(chat._id);
    }
  };

  return (
    <header className="sticky top-0 z-10 px-4 py-2 flex items-center bg-background">
      <div className="flex items-center gap-2 w-full">
        <SidebarTrigger className="-ml-1 text-foreground" />
        <Separator
          orientation="vertical"
          className="mr-2 data-[orientation=vertical]:h-4"
        />

        <div 
          className="p-2 w-full flex items-center gap-3 cursor-pointer hover:opacity-80 transition-opacity"
          onClick={handleAvatarClick}
        >
          {/* avatar */}
          <div className="relative">
            {chat.type === "direct" ? (
              <>
                <UserAvatar
                  type={"sidebar"}
                  name={derivedDisplayName || "I-Cool"}
                  avatarUrl={otherUser?.avatarUrl || undefined}
                />
                {/* todo: socket io */}
                <StatusBadge
                  status={
                    onlineUsers.includes(otherUser?._id ?? "") ? "online" : "offline"
                  }
                />
              </>
            ) : (
              <GroupChatAvatar
                participants={chat.participants}
                type="sidebar"
                customAvatarUrl={chat.group?.avatarUrl}
              />
            )}
          </div>

          {/* name */}
          <h2 className="font-semibold text-foreground">
            {chat.type === "direct" ? derivedDisplayName : chat.group?.name}
          </h2>
        </div>

        {chat.type === "group" && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="p-2 hover:bg-muted rounded-full transition-colors outline-none">
                <MoreVertical className="size-5 text-muted-foreground" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuItem onClick={handleUpdateGroupName}>
                <Edit2 className="mr-2 size-4" />
                <span>Đổi tên nhóm</span>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={handleUpdateAvatar}>
                <Camera className="mr-2 size-4" />
                <span>Đổi ảnh đại diện</span>
              </DropdownMenuItem>
              <DropdownMenuItem 
                onClick={handleLeaveGroup}
                className="text-destructive focus:bg-destructive/10 focus:text-destructive"
              >
                <LogOut className="mr-2 size-4" />
                <span>Rời khỏi nhóm</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>

      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept="image/*"
        className="hidden"
      />
    </header>
  );
};

export default ChatWindowHeader;
