import { Bell, Clock3 } from "lucide-react";

export default function Navbar({ page, user, onNotice }) {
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
          className="icon-button notification"
          type="button"
          aria-label="View notifications"
          title="Notifications"
          onClick={() => onNotice("You're all caught up.")}
        >
          <Bell size={18} /><i />
        </button>
        <div className="top-avatar" title={user.name} aria-label={`Logged in as ${user.name}`}>
          {user.name.slice(0, 1).toUpperCase()}
        </div>
      </div>
    </header>
  );
}
