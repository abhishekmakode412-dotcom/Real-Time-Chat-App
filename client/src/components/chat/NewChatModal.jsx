import { useEffect, useState } from "react";
import { Check, Users } from "lucide-react";
import { useChat } from "../../hooks/useChat.js";
import { useDebounce } from "../../hooks/useDebounce.js";
import { userApi } from "../../services/userApi.js";
import { Avatar } from "../common/Avatar.jsx";
import { Modal } from "../common/Modal.jsx";
import { Spinner } from "../common/Spinner.jsx";
import { SearchBar } from "../sidebar/SearchBar.jsx";

export const NewChatModal = ({ isOpen, onClose }) => {
  const { startDirectChat, createGroup } = useChat();

  const [mode, setMode] = useState("direct");
  const [query, setQuery] = useState("");
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [groupName, setGroupName] = useState("");
  const [selectedIds, setSelectedIds] = useState([]);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const debouncedQuery = useDebounce(query, 250);

  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    setLoading(true);
    userApi
      .searchUsers(debouncedQuery)
      .then((data) => {
        if (active) setUsers(data.users || []);
      })
      .catch(() => {
        if (active) setUsers([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [isOpen, debouncedQuery]);

  const handleClose = () => {
    setQuery("");
    setGroupName("");
    setSelectedIds([]);
    setError("");
    setMode("direct");
    onClose();
  };

  const handleSelectDirect = async (targetUser) => {
    setError("");
    setSubmitting(true);
    try {
      await startDirectChat(targetUser._id);
      handleClose();
    } catch (err) {
      setError(err.response?.data?.message || "Could not start chat");
    } finally {
      setSubmitting(false);
    }
  };

  const toggleGroupMember = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleCreateGroup = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await createGroup(groupName, selectedIds);
      handleClose();
    } catch (err) {
      setError(err.response?.data?.message || "Could not create group");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="New Conversation">
      <div className="mode-tabs">
        <button
          type="button"
          className={`mode-tab ${mode === "direct" ? "active" : ""}`}
          onClick={() => {
            setMode("direct");
            setError("");
          }}
        >
          Direct Message
        </button>
        <button
          type="button"
          className={`mode-tab ${mode === "group" ? "active" : ""}`}
          onClick={() => {
            setMode("group");
            setError("");
          }}
        >
          <Users size={15} /> Group Chat
        </button>
      </div>

      {error && <div className="alert-error">{error}</div>}

      {mode === "group" && (
        <label className="field" style={{ marginBottom: 12 }}>
          <span>Group Name</span>
          <input
            type="text"
            placeholder="Engineering Team"
            value={groupName}
            onChange={(e) => setGroupName(e.target.value)}
          />
        </label>
      )}

      <SearchBar
        value={query}
        onChange={setQuery}
        placeholder="Search users by username or email..."
      />

      <div className="modal-user-list">
        {loading ? (
          <div className="sidebar-empty">
            <Spinner size={22} label="Searching users..." />
          </div>
        ) : users.length === 0 ? (
          <div className="sidebar-empty">
            <p>No users found</p>
            <span>Ask another user to register first.</span>
          </div>
        ) : (
          users.map((item) => {
            const isSelected = selectedIds.includes(item._id);
            return (
              <button
                key={item._id}
                type="button"
                disabled={submitting}
                className={`user-pick-item ${isSelected ? "selected" : ""}`}
                onClick={() =>
                  mode === "direct"
                    ? handleSelectDirect(item)
                    : toggleGroupMember(item._id)
                }
              >
                <Avatar
                  name={item.username}
                  color={item.avatarColor}
                  size={36}
                />
                <div className="user-pick-info">
                  <strong>{item.username}</strong>
                  <span>{item.email}</span>
                </div>
                {mode === "group" && isSelected && (
                  <span className="check-pill">
                    <Check size={14} />
                  </span>
                )}
              </button>
            );
          })
        )}
      </div>

      {mode === "group" && (
        <button
          type="button"
          className="btn-primary"
          disabled={
            submitting || !groupName.trim() || selectedIds.length < 2
          }
          onClick={handleCreateGroup}
        >
          {submitting
            ? "Creating..."
            : `Create Group (${selectedIds.length} selected)`}
        </button>
      )}
    </Modal>
  );
};
