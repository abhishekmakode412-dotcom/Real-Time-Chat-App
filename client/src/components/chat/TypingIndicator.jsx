export const TypingIndicator = ({ users = [] }) => {
  if (!users.length) return null;

  const label =
    users.length === 1
      ? `${users[0].username} is typing`
      : `${users.map((u) => u.username).join(", ")} are typing`;

  return (
    <div className="typing-indicator">
      <div className="typing-dots">
        <span />
        <span />
        <span />
      </div>
      <span>{label}</span>
    </div>
  );
};
