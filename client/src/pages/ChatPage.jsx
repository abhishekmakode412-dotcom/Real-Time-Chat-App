import { useState } from "react";
import { LogOut, MessageSquarePlus, Wifi, WifiOff } from "lucide-react";
import { ChatWindow } from "../components/chat/ChatWindow.jsx";
import { NewChatModal } from "../components/chat/NewChatModal.jsx";
import { Avatar } from "../components/common/Avatar.jsx";
import { ConversationList } from "../components/sidebar/ConversationList.jsx";
import { SearchBar } from "../components/sidebar/SearchBar.jsx";
import { useAuth } from "../hooks/useAuth.js";
import { useChat } from "../hooks/useChat.js";
import { useSocket } from "../hooks/useSocket.js";

export const ChatPage = () => {
  const { user, logout } = useAuth();
  const { activeConversation, selectConversation } = useChat();
  const { connected } = useSocket();

  const [searchQuery, setSearchQuery] = useState("");
  const [newChatOpen, setNewChatOpen] = useState(false);

  return (
    <div
      className={`chat-shell ${
        activeConversation ? "has-active-chat" : "no-active-chat"
      }`}
    >
      <aside className="sidebar">
        <header className="sidebar-header">
          <div className="me-card">
            <Avatar
              name={user?.username}
              color={user?.avatarColor}
              online={connected}
              showStatus
              size={40}
            />
            <div className="me-meta">
              <strong>{user?.username}</strong>
              <span className={`conn-tag ${connected ? "online" : "offline"}`}>
                {connected ? <Wifi size={12} /> : <WifiOff size={12} />}
                {connected ? "Connected" : "Reconnecting"}
              </span>
            </div>
          </div>

          <div className="sidebar-actions">
            <button
              type="button"
              className="icon-btn"
              onClick={() => setNewChatOpen(true)}
              title="New conversation"
              aria-label="New conversation"
            >
              <MessageSquarePlus size={19} />
            </button>
            <button
              type="button"
              className="icon-btn"
              onClick={logout}
              title="Sign out"
              aria-label="Sign out"
            >
              <LogOut size={19} />
            </button>
          </div>
        </header>

        <div className="sidebar-search">
          <SearchBar value={searchQuery} onChange={setSearchQuery} />
        </div>

        <ConversationList searchQuery={searchQuery} />
      </aside>

      <ChatWindow
        onBackMobile={() => selectConversation(null)}
        onOpenNewChat={() => setNewChatOpen(true)}
      />

      <NewChatModal
        isOpen={newChatOpen}
        onClose={() => setNewChatOpen(false)}
      />
    </div>
  );
};
