import { Clock3 } from "lucide-react";

export default function Navbar({ page, user, onProfile }) {
  const today = new Date().toLocaleDateString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
  });

  return (
    <header className="topbar">
      <div className="breadcrumb" aria-label="Breadcrumb">
        Workspace <span>/</span> <strong>{page}</strong>
      </div>
      <div className="top-actions">
        <div className="date-chip"><Clock3 size={15} />{today}</div>
        <button
          className="top-avatar"
          type="button"
          title="View profile"
          aria-label={`View profile for ${user.name}`}
          onClick={onProfile}
        >
          {user.name.slice(0, 1).toUpperCase()}
        </button>
      </div>
    </header>
  );
}
