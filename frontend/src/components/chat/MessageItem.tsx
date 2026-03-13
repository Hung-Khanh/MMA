import { cn, formatMessageTime } from "@/lib/utils";
import type { Conversation, Message, Participant } from "@/types/chat";
import UserAvatar from "./UserAvatar";
import { Card } from "../ui/card";
import { Badge } from "../ui/badge";
import { Trash2, Undo2 } from "lucide-react";
import { Button } from "../ui/button";
import { useChatStore } from "@/stores/useChatStore";
import { useUserStore } from "@/stores/useUserStore";
import { useState } from "react";

interface MessageItemProps {
  message: Message;
  index: number;
  messages: Message[];
  selectedConvo: Conversation;
  lastMessageStatus: "delivered" | "seen";
}

const MessageItem = ({
  message,
  index,
  messages,
  selectedConvo,
  lastMessageStatus,
}: MessageItemProps) => {
  const prev = index + 1 < messages.length ? messages[index + 1] : undefined;

  const isShowTime =
    index === 0 ||
    new Date(message.createdAt).getTime() -
      new Date(prev?.createdAt || 0).getTime() >
      300000; // 5 phút

  const isGroupBreak = isShowTime || message.senderId !== prev?.senderId;

  const participant = selectedConvo.participants.find(
    (p: Participant) => p._id.toString() === message.senderId.toString()
  );

  const { deleteMessage, recallMessage, reactToMessage } = useChatStore();
  const { fetchUserProfile, setIsFriendProfileOpen } = useUserStore();
  
  const [showActions, setShowActions] = useState(false);

  const handleAvatarClick = () => {
    if (participant?._id) {
      fetchUserProfile(participant._id);
      setIsFriendProfileOpen(true);
    }
  };

  // Group reactions by emoji
  const groupedReactions = message.reactions?.reduce((acc, r) => {
    acc[r.emoji] = (acc[r.emoji] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  return (
    <>
      {/* time */}
      {isShowTime && (
        <span className="flex justify-center text-xs text-muted-foreground px-1">
          {formatMessageTime(new Date(message.createdAt))}
        </span>
      )}

      <div
        className={cn(
          "flex gap-2 message-bounce mt-1",
          message.isOwn ? "justify-end" : "justify-start"
        )}
      >
        {/* avatar */}
        {!message.isOwn && (
          <div 
            className="w-8 cursor-pointer hover:opacity-80 transition-opacity"
            onClick={handleAvatarClick}
          >
            {isGroupBreak && (
              <UserAvatar
                type="chat"
                name={participant?.displayName ?? "I-Cool"}
                avatarUrl={participant?.avatarUrl ?? undefined}
              />
            )}
          </div>
        )}

        {/* tin nhắn */}
        <div
          className={cn(
            "max-w-xs lg:max-w-md space-y-1 flex flex-col group relative",
            message.isOwn ? "items-end" : "items-start"
          )}
          onMouseEnter={() => setShowActions(true)}
          onMouseLeave={() => setShowActions(false)}
        >
          {showActions && (
             <div className={cn(
               "absolute -top-6 flex items-center bg-background border shadow-sm rounded-md px-1 py-0.5 z-10 transition-opacity",
               message.isOwn ? "right-0" : "left-0"
             )}>
               <Button 
                 variant="ghost" 
                 size="icon" 
                 className="h-6 w-6 rounded-full"
                 onClick={() => reactToMessage(message._id, message.conversationId, "❤️")}
                 title="Thả tim"
               >
                 ❤️
               </Button>
               <Button 
                 variant="ghost" 
                 size="icon" 
                 className="h-6 w-6 rounded-full"
                 onClick={() => reactToMessage(message._id, message.conversationId, "👍")}
                 title="Thả Like"
               >
                 👍
               </Button>
               <Button 
                 variant="ghost" 
                 size="icon" 
                 className="h-6 w-6 rounded-full text-muted-foreground hover:text-foreground"
                 onClick={() => {
                   if (window.confirm("Bạn có chắc chắn muốn xóa tin nhắn này ở phía bạn không?")) {
                     deleteMessage(message._id, message.conversationId);
                   }
                 }}
                 title="Xóa ở phía tôi"
               >
                 <Trash2 className="h-3 w-3" />
               </Button>
               {message.isOwn && (
                 <Button 
                   variant="ghost" 
                   size="icon" 
                   className="h-6 w-6 rounded-full text-destructive hover:text-destructive/90"
                   onClick={() => {
                     if (window.confirm("Bạn có chắc chắn muốn thu hồi tin nhắn này với mọi người không?")) {
                       recallMessage(message._id, message.conversationId);
                     }
                   }}
                   title="Thu hồi với mọi người"
                 >
                   <Undo2 className="h-3 w-3" />
                 </Button>
               )}
             </div>
          )}

          <Card
            className={cn(
              "p-3 relative",
              message.isOwn ? "chat-bubble-sent border-0" : "chat-bubble-received"
            )}
          >
            <p className="text-sm leading-relaxed break-words">{message.content}</p>
            
            {/* Hiển thị lượt reaction */}
            {groupedReactions && Object.keys(groupedReactions).length > 0 && (
              <div className={cn(
                "absolute -bottom-3 flex bg-background border rounded-full px-1 shadow-sm text-xs space-x-1",
                message.isOwn ? "right-2" : "left-2"
              )}>
                {Object.entries(groupedReactions).map(([emoji, count]) => (
                  <span key={emoji} className="flex items-center space-x-0.5">
                    <span>{emoji}</span>
                    <span className="text-[10px] text-muted-foreground">{count}</span>
                  </span>
                ))}
              </div>
            )}
          </Card>

          {/* seen/ delivered */}
          {message.isOwn && message._id === selectedConvo.lastMessage?._id && (
            <Badge
              variant="outline"
              className={cn(
                "text-xs px-1.5 py-0.5 h-4 border-0",
                lastMessageStatus === "seen"
                  ? "bg-primary/20 text-primary"
                  : "bg-muted text-muted-foreground"
              )}
            >
              {lastMessageStatus}
            </Badge>
          )}
        </div>
      </div>
    </>
  );
};

export default MessageItem;
