export const Avatar = ({
  name = "?",
  color = "#6366f1",
  size = 40,
  online = false,
  showStatus = false,
  isGroup = false,
}) => {
  const initials = name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("") || "?";

  return (
    <div
      className="avatar"
      style={{
        width: size,
        height: size,
        backgroundColor: isGroup ? "#334155" : color,
        fontSize: Math.max(12, Math.round(size * 0.38)),
      }}
    >
      <span>{isGroup ? "#" : initials}</span>
      {showStatus && (
        <span className={`avatar-status ${online ? "is-online" : "is-offline"}`} />
      )}
    </div>
  );
};
