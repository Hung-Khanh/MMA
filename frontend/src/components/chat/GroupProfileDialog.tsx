import { Dialog, DialogContent } from "../ui/dialog";
import { useChatStore } from "@/stores/useChatStore";
import { useAuthStore } from "@/stores/useAuthStore";
import { useUserStore } from "@/stores/useUserStore";
import { Label } from "../ui/label";
import { Input } from "../ui/input";
import { Textarea } from "../ui/textarea";
import { Button } from "../ui/button";
import { 
  Users, 
  Settings, 
  LogOut, 
  Camera, 
  Save, 
  X,
  UserCheck
} from "lucide-react";
import UserAvatar from "./UserAvatar";
import { useState, useRef, useEffect } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../ui/tabs";
import GroupChatAvatar from "./GroupChatAvatar";
import { cn } from "@/lib/utils";

const GroupProfileDialog = () => {
  const { 
    isGroupProfileOpen, 
    setIsGroupProfileOpen, 
    conversations, 
    activeConversationId,
    updateGroupInfo,
    uploadGroupAvatar,
    leaveGroup
  } = useChatStore();
  const { user: currentUser } = useAuthStore();
  const { fetchUserProfile, setIsFriendProfileOpen } = useUserStore();

  const conversation = conversations.find(c => c._id === activeConversationId);
  const isCreator = conversation?.group?.createdBy === currentUser?._id;

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (conversation?.group) {
      setName(conversation.group.name);
      setDescription(conversation.group.description || "");
    }
  }, [conversation]);

  if (!conversation || conversation.type !== "group") return null;

  const handleUpdate = async () => {
    await updateGroupInfo(conversation._id, { name, description });
    setIsEditing(false);
  };

  const handleAvatarClick = () => {
    if (isCreator) {
      fileInputRef.current?.click();
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("file", file);
    await uploadGroupAvatar(conversation._id, formData);
  };

  const handleMemberClick = (userId: string) => {
    if (userId === currentUser?._id) return; // Don't show friend profile for self
    fetchUserProfile(userId);
    setIsFriendProfileOpen(true);
  };

  const handleLeave = async () => {
    if (window.confirm("Bạn có chắc muốn rời khỏi nhóm này?")) {
      await leaveGroup(conversation._id);
      setIsGroupProfileOpen(false);
    }
  };

  return (
    <Dialog open={isGroupProfileOpen} onOpenChange={setIsGroupProfileOpen}>
      <DialogContent className="max-w-2xl p-0 overflow-hidden bg-gradient-glass border-border/50 shadow-2xl rounded-2xl">
        <div className="relative h-32 bg-gradient-primary opacity-80">
          <Button
            variant="ghost"
            size="icon"
            className="absolute top-4 right-4 text-white hover:bg-white/20 rounded-full"
            onClick={() => setIsGroupProfileOpen(false)}
          >
            <X className="size-5" />
          </Button>
        </div>

        <div className="px-8 pb-8">
          <div className="relative -mt-16 mb-6 flex flex-col items-center sm:items-start sm:flex-row gap-6">
            <div 
              className={cn(
                "relative group",
                isCreator && "cursor-pointer"
              )}
              onClick={handleAvatarClick}
            >
              <GroupChatAvatar
                participants={conversation.participants}
                type="profile"
                customAvatarUrl={conversation.group?.avatarUrl}
                className="ring-4 ring-background shadow-glow transition-transform duration-300 group-hover:scale-105"
              />
              {isCreator && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/40 rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
                  <Camera className="size-8 text-white" />
                </div>
              )}
              <input 
                type="file" 
                ref={fileInputRef} 
                className="hidden" 
                onChange={handleFileChange} 
                accept="image/*"
              />
            </div>

            <div className="flex-1 text-center sm:text-left pt-16 sm:pt-20">
              {isEditing ? (
                <div className="space-y-3">
                  <Input 
                    value={name} 
                    onChange={(e) => setName(e.target.value)}
                    className="text-xl font-bold bg-background/50"
                    placeholder="Tên nhóm"
                  />
                  <div className="flex gap-2 justify-center sm:justify-start">
                    <Button size="sm" onClick={handleUpdate} className="bg-gradient-primary">
                      <Save className="size-4 mr-2" /> Lưu
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => setIsEditing(false)}>
                      Hủy
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                  <h2 className="text-3xl font-bold text-foreground">
                    {conversation.group.name}
                  </h2>
                  {isCreator && (
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      onClick={() => setIsEditing(true)}
                      className="text-muted-foreground hover:text-primary rounded-full"
                    >
                      <Settings className="size-4" />
                    </Button>
                  )}
                </div>
              )}
              <div className="flex items-center justify-center sm:justify-start gap-2 text-muted-foreground mt-2">
                <Users className="size-4" />
                <span className="text-sm font-medium">{conversation.participants.length} thành viên</span>
              </div>
            </div>
          </div>

          <Tabs defaultValue="info" className="w-full">
            <TabsList className="grid w-full grid-cols-2 mb-6 glass-light rounded-xl p-1">
              <TabsTrigger value="info" className="rounded-lg data-[state=active]:glass-strong transition-all">
                Thông tin
              </TabsTrigger>
              <TabsTrigger value="members" className="rounded-lg data-[state=active]:glass-strong transition-all">
                Thành viên
              </TabsTrigger>
            </TabsList>

            <TabsContent value="info" className="space-y-6">
              <div className="space-y-3">
                <Label className="text-sm font-bold uppercase tracking-wider text-muted-foreground">Mô tả nhóm</Label>
                {isEditing ? (
                  <Textarea 
                    value={description} 
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Thêm mô tả cho nhóm của bạn..."
                    className="min-h-[120px] bg-background/50 rounded-xl resize-none"
                  />
                ) : (
                  <div className="bg-muted/30 p-4 rounded-xl border border-border/50">
                    <p className="text-foreground leading-relaxed italic">
                      {conversation.group.description ? `"${conversation.group.description}"` : "Nhóm này chưa có mô tả nào."}
                    </p>
                  </div>
                )}
              </div>

              <div className="pt-4 border-t border-border/50 flex justify-between items-center">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <UserCheck className="size-4" />
                </div>
                <Button 
                  variant="destructive" 
                  size="sm" 
                  onClick={handleLeave}
                  className="rounded-full px-6 hover:bg-destructive/90 shadow-lg shadow-destructive/20"
                >
                  <LogOut className="size-4 mr-2" /> Rời khỏi nhóm
                </Button>
              </div>
            </TabsContent>

            <TabsContent value="members" className="mt-0">
              <div className="h-[250px] overflow-y-auto beautiful-scrollbar pr-2 space-y-2">
                {conversation.participants.map((member) => (
                  <div 
                    key={member._id}
                    className={cn(
                      "flex items-center gap-4 p-3 rounded-xl transition-all duration-300",
                      member._id !== currentUser?._id ? "hover:bg-muted/50 cursor-pointer" : "bg-primary/5 border border-primary/10"
                    )}
                    onClick={() => handleMemberClick(member._id)}
                  >
                    <UserAvatar 
                      type="chat" 
                      name={member.displayName} 
                      avatarUrl={member.avatarUrl ?? undefined} 
                    />
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <p className="font-semibold text-foreground">{member.displayName}</p>
                        {member._id === currentUser?._id && (
                          <span className="text-[10px] bg-primary/20 text-primary px-2 py-0.5 rounded-full font-bold uppercase transition-all">Bạn</span>
                        )}
                        {member._id === conversation.group.createdBy && (
                          <span className="text-[10px] bg-amber-500/20 text-amber-600 px-2 py-0.5 rounded-full font-bold uppercase transition-all">Chủ sở hữu</span>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground">Tham gia: {new Date(member.joinedAt).toLocaleDateString('vi-VN')}</p>
                    </div>
                  </div>
                ))}
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default GroupProfileDialog;
