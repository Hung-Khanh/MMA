import { cn } from "@/lib/utils";
import UserAvatar from "./UserAvatar";
import { Ellipsis } from "lucide-react";
import type { Participant } from "@/types/chat";

interface GroupChatAvatarProps {
  participants: Participant[];
  type: "chat" | "sidebar" | "profile";
  customAvatarUrl?: string | null;
  className?: string;
}

const GroupChatAvatar = ({ participants, type, customAvatarUrl, className }: GroupChatAvatarProps) => {
  if (customAvatarUrl) {
    return (
      <UserAvatar
        type={type}
        name="Group"
        avatarUrl={customAvatarUrl}
        className={className}
      />
    );
  }

  const avatars = [];
  const limit = Math.min(participants.length, 4);

  for (let i = 0; i < limit; i++) {
    const member = participants[i];
    avatars.push(
      <UserAvatar
        key={i}
        type={type}
        name={member.displayName}
        avatarUrl={member.avatarUrl ?? undefined}
      />
    );
  }

  return (
    <div className={cn("relative flex -space-x-2 *:data-[slot=avatar]:ring-background *:data-[slot=avatar]:ring-2", className)}>
      {avatars}

      {/* nếu nhiều hơn 4 avatar thì render dấu ... */}
      {participants.length > limit && (
        <div className="flex items-center z-10 justify-center size-8 rounded-full bg-muted ring-2 ring-background text-muted-foreground">
          <Ellipsis className="size-4" />
        </div>
      )}
    </div>
  );
};

export default GroupChatAvatar;
