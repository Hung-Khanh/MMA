import type { Conversation } from "@/types/chat";
import ChatCard from "./ChatCard";
import { useAuthStore } from "@/stores/useAuthStore";
import { useChatStore } from "@/stores/useChatStore";
import { cn } from "@/lib/utils";
import UserAvatar from "./UserAvatar";
import StatusBadge from "./StatusBadge";
import UnreadCountBadge from "./UnreadCountBadge";
import { useSocketStore } from "@/stores/useSocketStore";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MoreHorizontal, Trash2, Edit2 } from "lucide-react";
import { useFriendStore } from "@/stores/useFriendStore";
import { useUserStore } from "@/stores/useUserStore";

const DirectMessageCard = ({ convo }: { convo: Conversation }) => {
  const { user } = useAuthStore();
  const { activeConversationId, setActiveConversation, messages, fetchMessages } =
    useChatStore();
  const { onlineUsers } = useSocketStore();
  const { friends } = useFriendStore();

  if (!user) return null;

  const otherUser = convo.participants.find((p) => p._id !== user._id);
  if (!otherUser) return null;

  // Use nickname set by current user (keyed by current user's _id), fallback to displayName
  const friend = friends.find((f) => f._id === otherUser._id);
  const displayName =
    (friend?.nicknames && friend.nicknames[user._id]) ?? otherUser.displayName;

  const unreadCount = convo.unreadCounts[user._id];
  const lastMessage = convo.lastMessage?.content ?? "";

  const handleSelectConversation = async (id: string) => {
    setActiveConversation(id);
    if (!messages[id]) {
      await fetchMessages();
    }
  };

  const handleDeleteConversation = async () => {
    if (window.confirm("Bạn có chắc muốn xóa thẻ hội thoại này khỏi danh sách?")) {
      await useChatStore.getState().deleteConversation(convo._id);
    }
  };

  const handleSetNickname = async () => {
    const newName = window.prompt("Nhập biệt danh:", displayName);
    if (newName !== null && newName.trim() !== "") {
      await useFriendStore.getState().setNickname(otherUser._id, newName.trim());
    }
  };

  return (
    <ChatCard
      convoId={convo._id}
      name={displayName ?? ""}
      timestamp={
        convo.lastMessage?.createdAt
          ? new Date(convo.lastMessage.createdAt)
          : undefined
      }
      isActive={activeConversationId === convo._id}
      onSelect={handleSelectConversation}
      unreadCount={unreadCount}
      leftSection={
        <>
          <UserAvatar
            type="sidebar"
            name={displayName ?? ""}
            avatarUrl={otherUser.avatarUrl ?? undefined}
          />
          <StatusBadge
            status={
              onlineUsers.includes(otherUser?._id ?? "") ? "online" : "offline"
            }
          />
          {unreadCount > 0 && <UnreadCountBadge unreadCount={unreadCount} />}
        </>
      }
      subtitle={
        <p
          className={cn(
            "text-sm truncate",
            unreadCount > 0 ? "font-medium text-foreground" : "text-muted-foreground"
          )}
        >
          {lastMessage}
        </p>
      }
      onAvatarClick={() => {
        if (otherUser?._id) {
          useUserStore.getState().fetchUserProfile(otherUser._id);
          useUserStore.getState().setIsFriendProfileOpen(true);
        }
      }}
      actionMenu={
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="outline-none focus:outline-none ring-0">
              <MoreHorizontal className="size-4 text-muted-foreground hover:text-foreground hover:size-5 transition-smooth" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48 z-50">
            <DropdownMenuItem onClick={handleSetNickname}>
              <Edit2 className="mr-2 size-4" />
              <span>Đổi biệt danh</span>
            </DropdownMenuItem>
            <DropdownMenuItem 
              className="text-destructive focus:bg-destructive/10 focus:text-destructive"
              onClick={handleDeleteConversation}
            >
              <Trash2 className="mr-2 size-4" />
              <span>Xóa hội thoại</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      }
    />
  );
};

export default DirectMessageCard;
