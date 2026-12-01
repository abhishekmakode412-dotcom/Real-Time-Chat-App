import { useEffect, useRef } from "react";
import { Check, CheckCheck, FileText } from "lucide-react";
import { useAuth } from "../../hooks/useAuth.js";
import { ASSET_BASE_URL } from "../../services/api.js";
import { formatFileSize, formatMessageTime } from "../../utils/formatTime.js";
import { Avatar } from "../common/Avatar.jsx";
import { Spinner } from "../common/Spinner.jsx";

export const MessageList = ({ messages, isGroup, loading }) => {
  const { user } = useAuth();
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  if (loading) {
    return (
      <div className="chat-empty">
        <Spinner size={28} label="Loading messages..." />
      </div>
    );
  }

  if (messages.length === 0) {
    return (
      <div className="chat-empty">
        <p>No messages here yet</p>
        <span>Send a message below to start the conversation.</span>
      </div>
    );
  }

  return (
    <div className="message-list">
      {messages.map((msg, idx) => {
        const isOwn = msg.sender?._id === user?._id;
        const prev = messages[idx - 1];
        const showSender =
          !isOwn && (!prev || prev.sender?._id !== msg.sender?._id);

        const isReadByOthers =
          isOwn && (msg.readBy || []).some((id) => id !== user?._id);

        return (
          <div
            key={msg._id}
            className={`message-row ${isOwn ? "own" : "other"}`}
          >
            {!isOwn && (
              <div className="message-avatar-slot">
                {showSender && (
                  <Avatar
                    name={msg.sender?.username}
                    color={msg.sender?.avatarColor}
                    size={30}
                  />
                )}
              </div>
            )}

            <div className={`message-bubble ${isOwn ? "own" : "other"}`}>
              {isGroup && showSender && (
                <div className="message-sender">{msg.sender?.username}</div>
              )}

              {msg.attachments?.length > 0 && (
                <div className="message-attachments">
                  {msg.attachments.map((att, attIdx) => {
                    const fileUrl = `${ASSET_BASE_URL}${att.url}`;
                    if (att.mimeType?.startsWith("image/")) {
                      return (
                        <a
                          key={attIdx}
                          href={fileUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="attachment-image-link"
                        >
                          <img
                            src={fileUrl}
                            alt={att.name}
                            className="attachment-image"
                          />
                        </a>
                      );
                    }
                    return (
                      <a
                        key={attIdx}
                        href={fileUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="attachment-file"
                      >
                        <FileText size={16} />
                        <div>
                          <span className="attachment-name">{att.name}</span>
                          <span className="attachment-size">
                            {formatFileSize(att.size)}
                          </span>
                        </div>
                      </a>
                    );
                  })}
                </div>
              )}

              {msg.text && <p className="message-text">{msg.text}</p>}

              <div className="message-meta">
                <span>{formatMessageTime(msg.createdAt)}</span>
                {isOwn && (
                  <span className={`read-tick ${isReadByOthers ? "read" : ""}`}>
                    {isReadByOthers ? (
                      <CheckCheck size={14} />
                    ) : (
                      <Check size={14} />
                    )}
                  </span>
                )}
              </div>
            </div>
          </div>
        );
      })}
      <div ref={bottomRef} />
    </div>
  );
};
