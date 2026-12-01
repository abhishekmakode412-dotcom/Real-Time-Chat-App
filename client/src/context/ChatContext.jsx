import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { chatApi } from "../services/chatApi.js";
import { messageApi } from "../services/messageApi.js";
import { AuthContext } from "./AuthContext.jsx";
import { SocketContext } from "./SocketContext.jsx";

export const ChatContext = createContext(null);

export const ChatProvider = ({ children }) => {
  const { user } = useContext(AuthContext);
  const { socket } = useContext(SocketContext);

  const [conversations, setConversations] = useState([]);
  const [activeConversation, setActiveConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [loadingConversations, setLoadingConversations] = useState(false);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [typingByChat, setTypingByChat] = useState({});

  const activeIdRef = useRef(null);
  activeIdRef.current = activeConversation?._id || null;

  const fetchConversations = useCallback(async () => {
    if (!user) return;
    setLoadingConversations(true);
    try {
      const data = await chatApi.getConversations();
      setConversations(data.conversations || []);
    } finally {
      setLoadingConversations(false);
    }
  }, [user]);

  useEffect(() => {
    if (user) {
      fetchConversations();
    } else {
      setConversations([]);
      setActiveConversation(null);
      setMessages([]);
      setTypingByChat({});
    }
  }, [user, fetchConversations]);

  const selectConversation = useCallback(
    async (conversation) => {
      if (!conversation) {
        setActiveConversation(null);
        setMessages([]);
        return;
      }

      if (socket && activeIdRef.current && activeIdRef.current !== conversation._id) {
        socket.emit("leave_chat", activeIdRef.current);
      }

      setActiveConversation(conversation);
      setLoadingMessages(true);

      try {
        const data = await messageApi.getMessages(conversation._id);
        setMessages(data.messages || []);

        if (socket) {
          socket.emit("join_chat", conversation._id);
          socket.emit("message_read", { conversationId: conversation._id });
        } else {
          await messageApi.markAsRead(conversation._id);
        }

        setConversations((prev) =>
          prev.map((c) =>
            c._id === conversation._id ? { ...c, unreadCount: 0 } : c
          )
        );
      } finally {
        setLoadingMessages(false);
      }
    },
    [socket]
  );

  const startDirectChat = async (targetUserId) => {
    const data = await chatApi.accessDirectChat(targetUserId);
    const conv = data.conversation;
    setConversations((prev) => {
      const exists = prev.some((c) => c._id === conv._id);
      return exists ? prev : [conv, ...prev];
    });
    await selectConversation(conv);
    return conv;
  };

  const createGroup = async (groupName, participantIds) => {
    const data = await chatApi.createGroupChat({ groupName, participantIds });
    const conv = data.conversation;
    setConversations((prev) => [conv, ...prev]);
    await selectConversation(conv);
    return conv;
  };

  const sendMessage = async (text, files = []) => {
    if (!activeConversation) return;

    if (files.length > 0) {
      const formData = new FormData();
      formData.append("text", text || "");
      files.forEach((file) => formData.append("attachments", file));
      const data = await messageApi.sendMessageWithFiles(
        activeConversation._id,
        formData
      );
      return data.message;
    }

    if (!socket) return;

    return new Promise((resolve, reject) => {
      socket.emit(
        "send_message",
        { conversationId: activeConversation._id, text },
        (response) => {
          if (response?.ok) {
            resolve(response.message);
          } else {
            reject(new Error(response?.error || "Failed to send message"));
          }
        }
      );
    });
  };

  useEffect(() => {
    if (!socket || !user) return;

    const handleNewMessage = (incoming) => {
      const convId = incoming.conversation?.toString();
      if (convId === activeIdRef.current) {
        setMessages((prev) => {
          if (prev.some((m) => m._id === incoming._id)) return prev;
          return [...prev, incoming];
        });

        if (incoming.sender?._id !== user._id) {
          socket.emit("message_read", { conversationId: convId });
        }
      }
    };

    const handleConversationUpdated = ({ conversationId, lastMessage }) => {
      setConversations((prev) => {
        const idx = prev.findIndex((c) => c._id === conversationId);
        if (idx === -1) {
          fetchConversations();
          return prev;
        }

        const isActive = conversationId === activeIdRef.current;
        const fromOther = lastMessage?.sender?._id !== user._id;
        const updated = {
          ...prev[idx],
          lastMessage,
          updatedAt: lastMessage?.createdAt || new Date().toISOString(),
          unreadCount:
            isActive || !fromOther ? 0 : (prev[idx].unreadCount || 0) + 1,
        };

        const rest = prev.filter((_, i) => i !== idx);
        return [updated, ...rest];
      });
    };

    const handleConversationCreated = (newConv) => {
      setConversations((prev) => {
        if (prev.some((c) => c._id === newConv._id)) return prev;
        return [newConv, ...prev];
      });
    };

    const handleTyping = ({ conversationId, user: typingUser }) => {
      if (!typingUser || typingUser._id === user._id) return;
      setTypingByChat((prev) => {
        const list = prev[conversationId] || [];
        if (list.some((u) => u._id === typingUser._id)) return prev;
        return { ...prev, [conversationId]: [...list, typingUser] };
      });
    };

    const handleStopTyping = ({ conversationId, userId }) => {
      setTypingByChat((prev) => {
        const list = prev[conversationId] || [];
        return {
          ...prev,
          [conversationId]: list.filter((u) => u._id !== userId),
        };
      });
    };

    const handleMessagesRead = ({ conversationId, userId }) => {
      if (conversationId === activeIdRef.current) {
        setMessages((prev) =>
          prev.map((m) =>
            m.readBy?.includes(userId)
              ? m
              : { ...m, readBy: [...(m.readBy || []), userId] }
          )
        );
      }
    };

    socket.on("new_message", handleNewMessage);
    socket.on("conversation_updated", handleConversationUpdated);
    socket.on("conversation_created", handleConversationCreated);
    socket.on("typing", handleTyping);
    socket.on("stop_typing", handleStopTyping);
    socket.on("messages_read", handleMessagesRead);

    return () => {
      socket.off("new_message", handleNewMessage);
      socket.off("conversation_updated", handleConversationUpdated);
      socket.off("conversation_created", handleConversationCreated);
      socket.off("typing", handleTyping);
      socket.off("stop_typing", handleStopTyping);
      socket.off("messages_read", handleMessagesRead);
    };
  }, [socket, user, fetchConversations]);

  return (
    <ChatContext.Provider
      value={{
        conversations,
        activeConversation,
        messages,
        loadingConversations,
        loadingMessages,
        typingByChat,
        fetchConversations,
        selectConversation,
        startDirectChat,
        createGroup,
        sendMessage,
      }}
    >
      {children}
    </ChatContext.Provider>
  );
};
