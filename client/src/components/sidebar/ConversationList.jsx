import { useAuth } from "../../hooks/useAuth.js";
import { useChat } from "../../hooks/useChat.js";
import { useSocket } from "../../hooks/useSocket.js";
import { formatConversationTime } from "../../utils/formatTime.js";
import { Avatar } from "../common/Avatar.jsx";
import { Spinner } from "../common/Spinner.jsx";

export const ConversationList = ({ searchQuery, onSelect }) => {
  const { user } = useAuth();
  const {
    conversations,
    activeConversation,
    selectConversation,
    loadingConversations,
    typingByChat,
  } = useChat();
  const { onlineUsers } = useSocket();

  const getChatMeta = (conv) => {
    if (conv.isGroup) {
      return {
        title: conv.groupName || "Unnamed Group",
        color: "#475569",
        online: false,
        isGroup: true,
      };
    }
    const other =
      conv.participants?.find((p) => p._id !== user?._id) ||
      conv.participants?.[0];
    return {
      title: other?.username || "Unknown User",
      color: other?.avatarColor || "#6366f1",
      online: other ? onlineUsers.includes(other._id) : false,
      isGroup: false,
    };
  };

  const filtered = conversations.filter((conv) => {
    if (!searchQuery.trim()) return true;
    const { title } = getChatMeta(conv);
    return title.toLowerCase().includes(searchQuery.trim().toLowerCase());
  });

  if (loadingConversations) {
    return (
      <div className="sidebar-empty">
        <Spinner size={22} label="Loading chats..." />
      </div>
    );
  }

  if (filtered.length === 0) {
    return (
      <div className="sidebar-empty">
        <p>No conversations yet.</p>
        <span>Start a new direct or group chat above.</span>
      </div>
    );
  }

  return (
    <div className="conversation-list">
      {filtered.map((conv) => {
        const meta = getChatMeta(conv);
        const isActive = activeConversation?._id === conv._id;
        const typingUsers = typingByChat[conv._id] || [];

        let preview = "No messages yet";
        if (typingUsers.length > 0) {
          preview = `${typingUsers[0].username} is typing...`;
        } else if (conv.lastMessage) {
          const senderPrefix =
            conv.lastMessage.sender?._id === user?._id
              ? "You: "
              : conv.isGroup && conv.lastMessage.sender?.username
              ? `${conv.lastMessage.sender.username}: `
              : "";
          const content =
            conv.lastMessage.text ||
            (conv.lastMessage.attachments?.length ? "Sent an attachment" : "");
          preview = `${senderPrefix}${content}`;
        }

        return (
          <button
            key={conv._id}
            type="button"
            className={`conversation-item ${isActive ? "is-active" : ""}`}
            onClick={() => {
              selectConversation(conv);
              onSelect?.(conv);
            }}
          >
            <Avatar
              name={meta.title}
              color={meta.color}
              online={meta.online}
              showStatus={!meta.isGroup}
              isGroup={meta.isGroup}
              size={44}
            />
            <div className="conversation-meta">
              <div className="conversation-top">
                <span className="conversation-title">{meta.title}</span>
                <span className="conversation-time">
                  {formatConversationTime(
                    conv.lastMessage?.createdAt || conv.updatedAt
                  )}
                </span>
              </div>
              <div className="conversation-bottom">
                <span
                  className={`conversation-preview ${
                    typingUsers.length > 0 ? "is-typing" : ""
                  }`}
                >
                  {preview}
                </span>
                {conv.unreadCount > 0 && (
                  <span className="unread-badge">{conv.unreadCount}</span>
                )}
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );
};
