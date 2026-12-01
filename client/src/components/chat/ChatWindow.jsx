import { ArrowLeft, MessageSquareDashed, Users } from "lucide-react";
import { useAuth } from "../../hooks/useAuth.js";
import { useChat } from "../../hooks/useChat.js";
import { useSocket } from "../../hooks/useSocket.js";
import { Avatar } from "../common/Avatar.jsx";
import { UserStatusBadge } from "../sidebar/UserStatusBadge.jsx";
import { MessageInput } from "./MessageInput.jsx";
import { MessageList } from "./MessageList.jsx";
import { TypingIndicator } from "./TypingIndicator.jsx";

export const ChatWindow = ({ onBackMobile, onOpenNewChat }) => {
  const { user } = useAuth();
  const { activeConversation, messages, loadingMessages, typingByChat } =
    useChat();
  const { onlineUsers } = useSocket();

  if (!activeConversation) {
    return (
      <section className="chat-window empty-state">
        <div className="welcome-card">
          <div className="welcome-icon">
            <MessageSquareDashed size={36} />
          </div>
          <h2>Welcome to PulseChat</h2>
          <p>
            Select a conversation from the sidebar or start a new direct or
            group chat in real time.
          </p>
          <button type="button" className="btn-primary" onClick={onOpenNewChat}>
            Start a Conversation
          </button>
        </div>
      </section>
    );
  }

  const isGroup = activeConversation.isGroup;
  const otherUser = !isGroup
    ? activeConversation.participants?.find((p) => p._id !== user?._id) ||
      activeConversation.participants?.[0]
    : null;

  const title = isGroup
    ? activeConversation.groupName
    : otherUser?.username || "Direct Chat";

  const isOnline = otherUser ? onlineUsers.includes(otherUser._id) : false;
  const typingUsers = typingByChat[activeConversation._id] || [];

  return (
    <section className="chat-window">
      <header className="chat-header">
        <div className="chat-header-left">
          <button
            type="button"
            className="icon-btn mobile-only"
            onClick={onBackMobile}
            aria-label="Back to chats"
          >
            <ArrowLeft size={20} />
          </button>

          <Avatar
            name={title}
            color={otherUser?.avatarColor || "#475569"}
            online={isOnline}
            showStatus={!isGroup}
            isGroup={isGroup}
            size={40}
          />

          <div>
            <h2 className="chat-header-title">{title}</h2>
            <div className="chat-header-sub">
              {isGroup ? (
                <span className="group-members-label">
                  <Users size={13} />
                  {activeConversation.participants?.length || 0} members
                </span>
              ) : (
                <UserStatusBadge online={isOnline} />
              )}
            </div>
          </div>
        </div>
      </header>

      <MessageList
        messages={messages}
        isGroup={isGroup}
        loading={loadingMessages}
      />

      <TypingIndicator users={typingUsers} />
      <MessageInput />
    </section>
  );
};
