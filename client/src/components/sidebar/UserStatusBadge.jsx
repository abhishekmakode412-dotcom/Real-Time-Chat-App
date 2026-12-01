export const UserStatusBadge = ({ online }) => (
  <span className={`status-pill ${online ? "online" : "offline"}`}>
    <span className="status-dot" />
    {online ? "Online" : "Offline"}
  </span>
);
