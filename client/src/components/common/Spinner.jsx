export const Spinner = ({ size = 24, label = "" }) => (
  <div className="spinner-wrap">
    <div
      className="spinner"
      style={{ width: size, height: size }}
      aria-label="Loading"
    />
    {label && <span className="spinner-label">{label}</span>}
  </div>
);
