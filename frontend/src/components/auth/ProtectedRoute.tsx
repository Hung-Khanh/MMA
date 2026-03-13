import { useAuthStore } from "@/stores/useAuthStore";
import { useChatStore } from "@/stores/useChatStore";
import { useFriendStore } from "@/stores/useFriendStore";
import { useEffect, useState } from "react";
import { Navigate, Outlet } from "react-router";

const ProtectedRoute = () => {
  const { accessToken, loading, refresh, fetchMe } = useAuthStore();
  const [starting, setStarting] = useState(true);

  const init = async () => {
    const auth = useAuthStore.getState();
    let currentToken = auth.accessToken;

    // có thể xảy ra khi refresh trang
    if (!currentToken) {
      await refresh();
      currentToken = useAuthStore.getState().accessToken;
    }

    const currentUser = useAuthStore.getState().user;
    if (currentToken && !currentUser) {
      await fetchMe();
    }

    if (currentToken) {
      // Load app state if we have a session
      await Promise.all([
        useChatStore.getState().fetchConversations(),
        useFriendStore.getState().getFriends(),
      ]);
    }

    setStarting(false);
  };

  useEffect(() => {
    init();
  }, []);

  if (starting || loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        Đang tải trang...
      </div>
    );
  }

  if (!accessToken) {
    return (
      <Navigate
        to="/signin"
        replace
      />
    );
  }

  return <Outlet></Outlet>;
};

export default ProtectedRoute;
