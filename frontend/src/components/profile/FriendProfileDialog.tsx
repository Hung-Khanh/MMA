import { Dialog, DialogContent } from "../ui/dialog";
import ProfileCard from "./ProfileCard";
import { useUserStore } from "@/stores/useUserStore";
import { Label } from "../ui/label";
import { Mail, Phone, User as UserIcon, Calendar } from "lucide-react";
import { Skeleton } from "../ui/skeleton";

interface FriendProfileDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const FriendProfileDialog = ({ open, onOpenChange }: FriendProfileDialogProps) => {
  const { selectedUserProfile, isProfileLoading, clearSelectedProfile } = useUserStore();

  const handleClose = (isOpen: boolean) => {
    onOpenChange(isOpen);
    if (!isOpen) {
      setTimeout(clearSelectedProfile, 300); // Clear after fade out
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="overflow-y-auto max-h-[90vh] p-0 bg-transparent border-0 shadow-2xl max-w-2xl">
        <div className="bg-gradient-glass rounded-xl overflow-hidden">
          {isProfileLoading ? (
            <div className="p-8 space-y-4">
              <Skeleton className="h-48 w-full rounded-xl" />
              <div className="space-y-2">
                <Skeleton className="h-8 w-1/3" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-full" />
              </div>
            </div>
          ) : selectedUserProfile ? (
            <div className="flex flex-col">
              <ProfileCard user={selectedUserProfile} isOwnProfile={false} />
              
              <div className="p-6 space-y-6">
                <div>
                  <h3 className="text-lg font-semibold mb-4 text-foreground">Thông tin cơ bản</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-1">
                      <Label className="text-muted-foreground flex items-center gap-2">
                        <UserIcon className="size-4" /> Tên người dùng
                      </Label>
                      <p className="font-medium text-foreground">{selectedUserProfile.username}</p>
                    </div>
                    
                    <div className="space-y-1">
                      <Label className="text-muted-foreground flex items-center gap-2">
                        <Mail className="size-4" /> Email
                      </Label>
                      <p className="font-medium text-foreground">{selectedUserProfile.email}</p>
                    </div>

                    {selectedUserProfile.phone && (
                      <div className="space-y-1">
                        <Label className="text-muted-foreground flex items-center gap-2">
                          <Phone className="size-4" /> Số điện thoại
                        </Label>
                        <p className="font-medium text-foreground">{selectedUserProfile.phone}</p>
                      </div>
                    )}

                    <div className="space-y-1">
                      <Label className="text-muted-foreground flex items-center gap-2">
                        <Calendar className="size-4" /> Ngày tham gia
                      </Label>
                      <p className="font-medium text-foreground">
                        {new Date(selectedUserProfile.createdAt || Date.now()).toLocaleDateString('vi-VN')}
                      </p>
                    </div>
                  </div>
                </div>

                {selectedUserProfile.bio && (
                  <div>
                    <h3 className="text-lg font-semibold mb-2 text-foreground">Giới thiệu</h3>
                    <p className="text-muted-foreground leading-relaxed italic">
                      "{selectedUserProfile.bio}"
                    </p>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="p-12 text-center text-muted-foreground">
              Không tìm thấy thông tin người dùng.
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default FriendProfileDialog;
