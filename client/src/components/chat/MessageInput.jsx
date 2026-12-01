import { useEffect, useRef, useState } from "react";
import { Paperclip, SendHorizontal, X } from "lucide-react";
import { useChat } from "../../hooks/useChat.js";
import { useSocket } from "../../hooks/useSocket.js";

export const MessageInput = () => {
  const { activeConversation, sendMessage } = useChat();
  const { socket } = useSocket();

  const [text, setText] = useState("");
  const [files, setFiles] = useState([]);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  const fileInputRef = useRef(null);
  const typingTimeoutRef = useRef(null);
  const isTypingRef = useRef(false);

  useEffect(() => {
    setText("");
    setFiles([]);
    setError("");
    isTypingRef.current = false;
  }, [activeConversation?._id]);

  const emitStopTyping = () => {
    if (socket && activeConversation && isTypingRef.current) {
      socket.emit("stop_typing", { conversationId: activeConversation._id });
      isTypingRef.current = false;
    }
  };

  const handleTextChange = (value) => {
    setText(value);
    if (!socket || !activeConversation) return;

    if (!isTypingRef.current && value.trim()) {
      socket.emit("typing", { conversationId: activeConversation._id });
      isTypingRef.current = true;
    }

    clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      emitStopTyping();
    }, 1500);
  };

  const handleFilePick = (e) => {
    const picked = Array.from(e.target.files || []);
    if (picked.length > 0) {
      setFiles((prev) => [...prev, ...picked].slice(0, 5));
    }
    e.target.value = "";
  };

  const removeFile = (index) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if ((!text.trim() && files.length === 0) || sending) return;

    setError("");
    setSending(true);
    clearTimeout(typingTimeoutRef.current);
    emitStopTyping();

    try {
      await sendMessage(text.trim(), files);
      setText("");
      setFiles([]);
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Failed to send");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="message-input-wrap">
      {error && <div className="input-error">{error}</div>}

      {files.length > 0 && (
        <div className="selected-files">
          {files.map((file, idx) => (
            <div key={`${file.name}-${idx}`} className="file-chip">
              <span>{file.name}</span>
              <button
                type="button"
                onClick={() => removeFile(idx)}
                aria-label="Remove attachment"
              >
                <X size={13} />
              </button>
            </div>
          ))}
        </div>
      )}

      <form className="message-form" onSubmit={handleSubmit}>
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept="image/*,.pdf,.txt"
          hidden
          onChange={handleFilePick}
        />
        <button
          type="button"
          className="icon-btn"
          onClick={() => fileInputRef.current?.click()}
          title="Attach image, PDF, or text file"
        >
          <Paperclip size={19} />
        </button>

        <input
          type="text"
          className="message-text-input"
          placeholder="Write a message..."
          value={text}
          onChange={(e) => handleTextChange(e.target.value)}
        />

        <button
          type="submit"
          className="send-btn"
          disabled={sending || (!text.trim() && files.length === 0)}
          aria-label="Send message"
        >
          <SendHorizontal size={18} />
        </button>
      </form>
    </div>
  );
};
