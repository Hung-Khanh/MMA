import type { User } from "@/types/user";
import { Card, CardContent } from "../ui/card";
import UserAvatar from "../chat/UserAvatar";
import { Badge } from "../ui/badge";
import { cn } from "@/lib/utils";
import { useSocketStore } from "@/stores/useSocketStore";
import AvatarUploader from "./AvatarUploader";

interface ProfileCardProps {
  user: User | null;
  isOwnProfile?: boolean;
}

const ProfileCard = ({ user, isOwnProfile = false }: ProfileCardProps) => {
  const { onlineUsers } = useSocketStore();
  if (!user) return;


  const isOnline = onlineUsers.includes(user._id) ? true : false;

  return (
    <Card className="overflow-hidden p-0 bg-gradient-glass border-border/50 shadow-soft">
      <div className="h-24 bg-gradient-primary opacity-80" />
      <CardContent className="-mt-12 pb-6 flex flex-col sm:flex-row items-center sm:items-end gap-6 px-6">
        <div className="relative group">
          <UserAvatar
            type="profile"
            name={user.displayName}
            avatarUrl={user.avatarUrl ?? undefined}
            className="ring-4 ring-background shadow-glow transition-transform duration-300 group-hover:scale-105"
          />

          {isOwnProfile && <AvatarUploader />}
        </div>

        {/* user info */}
        <div className="text-center sm:text-left flex-1 pb-2">
          <div className="flex flex-col sm:flex-row sm:items-center gap-2 mb-1">
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              {user.displayName}
            </h1>
            
            <Badge
              className={cn(
                "w-fit mx-auto sm:mx-0 flex items-center gap-1 capitalize py-0 px-2 text-[10px]",
                isOnline ? "status-online text-white" : "status-offline text-white"
              )}
            >
              {isOnline ? "online" : "offline"}
            </Badge>
          </div>

          {user.bio && (
            <p className="text-muted-foreground text-sm max-w-lg line-clamp-2 italic">
              "{user.bio}"
            </p>
          ) || (
            <p className="text-muted-foreground/50 text-sm italic">Chưa có lời giới thiệu</p>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default ProfileCard;
