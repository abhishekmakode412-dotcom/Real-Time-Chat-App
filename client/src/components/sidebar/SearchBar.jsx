import { Search, X } from "lucide-react";

export const SearchBar = ({ value, onChange, placeholder = "Search chats or people..." }) => (
  <div className="search-bar">
    <Search size={16} className="search-icon" />
    <input
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
    />
    {value && (
      <button
        type="button"
        className="search-clear"
        onClick={() => onChange("")}
        aria-label="Clear search"
      >
        <X size={14} />
      </button>
    )}
  </div>
);
