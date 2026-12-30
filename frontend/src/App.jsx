import { useEffect, useMemo, useState } from "react";
import {
  Activity, CheckCircle2, ChevronDown, CircleHelp, ClipboardList,
  Clock3, Filter, Headphones, LayoutDashboard, LogOut, Plus,
  Search, ShieldCheck, Ticket, X, ArrowUpRight, UserRound,
} from "lucide-react";
import { request } from "./api";
import Navbar from "./Navbar";

const initialUser = () => {
  try { return JSON.parse(localStorage.getItem("helpdesk_user")); }
  catch { return null; }
};
const dateLabel = value => new Date(value).toLocaleDateString(undefined, {
  month: "short", day: "numeric", year: "numeric",
});
const statusClass = value => value.toLowerCase().replaceAll(" ", "-");

export default function App() {
  const [user, setUser] = useState(initialUser);
  const [tickets, setTickets] = useState([]);
  const [page, setPage] = useState("Overview");
  const [authMode, setAuthMode] = useState("login");
  const [auth, setAuth] = useState({ name: "", email: "", password: "" });
  const [form, setForm] = useState({ title: "", category: "Technical issue", priority: "Medium", description: "" });
  const [showCreate, setShowCreate] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [showProfile, setShowProfile] = useState(false);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function loadTickets() {
    const data = await request("/tickets");
    setTickets(Array.isArray(data) ? data : []);
  }

  useEffect(() => {
    if (user) loadTickets().catch(e => setError(e.message));
  }, [user?.id]);

  function signOut() {
    localStorage.removeItem("helpdesk_token");
    localStorage.removeItem("helpdesk_user");
    setUser(null); setTickets([]); setPage("Overview"); setNotice("");
  }

  async function submitAuth(event) {
    event.preventDefault(); setBusy(true); setError("");
    try {
      const data = await request(`/auth/${authMode}`, {
        method: "POST", body: JSON.stringify(auth),
      });
      localStorage.setItem("helpdesk_token", data.token);
      localStorage.setItem("helpdesk_user", JSON.stringify(data.user));
      setUser(data.user); setNotice(`Welcome ${data.user.name.split(" ")[0]}!`);
    } catch (e) { setError(e.message); }
    finally { setBusy(false); }
  }

  async function createTicket(event) {
    event.preventDefault(); setBusy(true); setError("");
    try {
      await request("/tickets", { method: "POST", body: JSON.stringify(form) });
      setForm({ title: "", category: "Technical issue", priority: "Medium", description: "" });
      setShowCreate(false); await loadTickets(); setNotice("Your ticket has been submitted.");
    } catch (e) { setError(e.message); }
    finally { setBusy(false); }
  }

  async function updateTicket(id, updates) {
    try {
      const updated = await request(`/tickets/${id}`, { method: "PATCH", body: JSON.stringify(updates) });
      setTickets(current => current.map(ticket => ticket.id === id ? updated : ticket));
      if (selectedTicket?.id === id) setSelectedTicket(updated);
      setNotice("Ticket updated.");
    } catch (e) { setError(e.message); }
  }

  const stats = useMemo(() => ({
    total: tickets.length,
    open: tickets.filter(t => t.status === "Open").length,
    progress: tickets.filter(t => t.status === "In Progress").length,
    resolved: tickets.filter(t => ["Resolved", "Closed"].includes(t.status)).length,
  }), [tickets]);

  const filtered = tickets.filter(ticket => {
    const haystack = `${ticket.title} ${ticket.requester} ${ticket.category} ${ticket.id}`.toLowerCase();
    return haystack.includes(search.toLowerCase()) && (filter === "All" || ticket.status === filter);
  });

  if (!user) return (
    <div className="auth-shell">
      <div className="auth-art">
        <div className="brand light"><span className="brand-mark"><Headphones size={22} /></span> helpdesk</div>
        <div className="art-copy">
          <span className="eyebrow">SUPPORT, SIMPLIFIED</span>
          <h1>Great support starts with a better conversation.</h1>
          <p>One place to raise requests, track progress, and get back to what matters.</p>
          <div className="art-stat"><div className="avatar-stack"><i>JD</i><i>MK</i><i>AS</i></div><span>Built for teams that care.</span></div>
        </div>
        <div className="art-footer">HELPDESK WORKSPACE · 2026</div>
      </div>
      <div className="auth-panel">
        <form className="auth-form" onSubmit={submitAuth}>
          <div className="mobile-brand brand"><span className="brand-mark"><Headphones size={22} /></span> helpdesk</div>
          <span className="eyebrow">WELCOME {authMode === "login" ? "BACK" : "ABOARD"}</span>
          <h2>{authMode === "login" ? "Sign in to your account" : "Create your account"}</h2>
          <p className="muted">{authMode === "login" ? "Enter your details to access your workspace." : "Get started with your support workspace."}</p>
          {authMode === "register" && <label>Full name<input required minLength="2" maxLength="80" value={auth.name} onChange={e => setAuth({ ...auth, name: e.target.value })} placeholder="e.g. Alex Morgan" /></label>}
          <label>Email address<input required type="email" autoComplete="email" value={auth.email} onChange={e => setAuth({ ...auth, email: e.target.value })} placeholder="you@company.com" /></label>
          <label>Password<input required minLength="8" type="password" autoComplete={authMode === "login" ? "current-password" : "new-password"} value={auth.password} onChange={e => setAuth({ ...auth, password: e.target.value })} placeholder="At least 8 characters" /></label>
          {error && <div className="alert" role="alert">{error}</div>}
          <button className="primary full" disabled={busy}>{busy ? "Please wait…" : authMode === "login" ? "Sign in" : "Create account"}</button>
          <p className="switch-auth">{authMode === "login" ? "New to HelpDesk?" : "Already have an account?"} <button type="button" className="text-button" onClick={() => { setAuthMode(authMode === "login" ? "register" : "login"); setError(""); }}> {authMode === "login" ? "Create an account" : "Sign in"}</button></p>
          <div className="secure-note"><ShieldCheck size={15} /> Your workspace is protected with secure authentication.</div>
        </form>
      </div>
    </div>
  );

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand"><span className="brand-mark"><Headphones size={21} /></span> helpdesk<span className="brand-dot">.</span></div>
        <div className="workspace"><div className="workspace-icon">W</div><div><strong>Workspace</strong><small>Support team</small></div><ChevronDown size={15} /></div>
        <div className="nav-label">WORKSPACE</div>
        <nav aria-label="Main navigation">
          <button className={page === "Overview" ? "active" : ""} onClick={() => setPage("Overview")}><LayoutDashboard size={18} /> Overview</button>
          <button className={page === "All tickets" ? "active" : ""} onClick={() => setPage("All tickets")}><Ticket size={18} /> {user.role === "admin" ? "All tickets" : "My tickets"}<span className="nav-count">{tickets.length}</span></button>
        </nav>
        <div className="nav-label second">PREFERENCES</div>
        <nav aria-label="Preferences"><button onClick={() => setNotice("Help is available from your support administrator.")}><CircleHelp size={18} /> Help &amp; support</button></nav>
        <div className="sidebar-bottom">
          <div className="upgrade-card"><div className="upgrade-icon"><Activity size={17} /></div><strong>Keep work moving</strong><p>Stay on top of every request with your support workspace.</p></div>
          <div className="profile">
            <div className="profile-avatar">{user.name.slice(0, 1).toUpperCase()}</div>
            <button className="profile-info profile-open" onClick={() => setShowProfile(true)}><strong>{user.name}</strong><small>{user.role === "admin" ? "Administrator" : "Team member"}</small></button>
            <button className="icon-button" title="Sign out" aria-label="Sign out" onClick={signOut}><LogOut size={17} /></button>
          </div>
        </div>
      </aside>

      <main className="main">
        <Navbar page={page} user={user} onNotice={setNotice} />
        <div className="content">
          <div className="page-heading">
            <div><span className="eyebrow">YOUR SUPPORT CENTER</span><h1>{page === "Overview" ? `Good to see you, ${user.name.split(" ")[0]}` : user.role === "admin" ? "All support tickets" : "My support tickets"}</h1><p>{page === "Overview" ? "Here’s what’s happening with your support requests today." : "Manage requests and keep every conversation moving."}</p></div>
            <button className="primary" onClick={() => { setShowCreate(true); setError(""); }}><Plus size={17} /> New ticket</button>
          </div>
          {error && <div className="alert page-alert" role="alert">{error}<button onClick={() => setError("")} aria-label="Dismiss error"><X size={15} /></button></div>}
          {notice && <div className="notice" role="status"><CheckCircle2 size={16} />{notice}<button onClick={() => setNotice("")} aria-label="Dismiss notification"><X size={15} /></button></div>}

          <section className="stats-grid" aria-label="Ticket statistics">
            <Stat icon={<ClipboardList />} label="Total tickets" value={stats.total} note="All submitted requests" tone="blue" />
            <Stat icon={<Clock3 />} label="Open tickets" value={stats.open} note="Awaiting attention" tone="amber" />
            <Stat icon={<Activity />} label="In progress" value={stats.progress} note="Currently being worked on" tone="purple" />
            <Stat icon={<CheckCircle2 />} label="Resolved" value={stats.resolved} note="Successfully completed" tone="green" />
          </section>

          <section className="ticket-panel">
            <div className="panel-heading"><div><h2>{page === "Overview" ? "Recent tickets" : "Ticket queue"}</h2><p>Track and manage your support requests.</p></div><button className="outline-button" onClick={() => { setPage("All tickets"); setFilter("All"); }}><Filter size={15} /> View all</button></div>
            <div className="table-tools"><div className="search-box"><Search size={16} /><input aria-label="Search tickets" placeholder="Search tickets…" value={search} onChange={e => setSearch(e.target.value)} /></div><select aria-label="Filter tickets by status" value={filter} onChange={e => setFilter(e.target.value)}><option>All</option><option>Open</option><option>In Progress</option><option>Resolved</option><option>Closed</option></select></div>
            <div className="table-wrap"><table><thead><tr><th>REQUEST</th><th>REQUESTER</th><th>PRIORITY</th><th>STATUS</th><th>CREATED</th>{user.role === "admin" && <th>UPDATE STATUS</th>}</tr></thead>
              <tbody>
                {(page === "Overview" ? filtered.slice(0, 6) : filtered).map(ticket => (
                  <tr key={ticket.id}>
                    <td><button className="ticket-link" onClick={() => setSelectedTicket(ticket)}><span className="ticket-title">{ticket.title}</span><ArrowUpRight size={12} /></button><small className="ticket-id">#{ticket.id.slice(0, 8)} · {ticket.category}</small></td>
                    <td><div className="requester"><span>{ticket.requester.slice(0, 1).toUpperCase()}</span>{ticket.requester}</div></td>
                    <td><span className={`priority ${ticket.priority.toLowerCase()}`}><i />{ticket.priority}</span></td>
                    <td><span className={`status ${statusClass(ticket.status)}`}>{ticket.status}</span></td>
                    <td className="date-cell">{dateLabel(ticket.createdAt)}</td>
                    {user.role === "admin" && <td><select className="status-select" aria-label={`Update status for ${ticket.title}`} value={ticket.status} onChange={e => updateTicket(ticket.id, { status: e.target.value })}><option>Open</option><option>In Progress</option><option>Resolved</option><option>Closed</option></select></td>}
                  </tr>
                ))}
                {filtered.length === 0 && <tr><td colSpan={user.role === "admin" ? 6 : 5}><div className="empty"><div className="empty-icon"><Ticket size={22} /></div><strong>No tickets found</strong><p>Try another search or create a new support ticket.</p><button className="text-button" onClick={() => setShowCreate(true)}>Create your first ticket</button></div></td></tr>}
              </tbody>
            </table></div>
            <div className="table-footer"><span>Showing {Math.min(page === "Overview" ? 6 : filtered.length, filtered.length)} of {filtered.length} tickets</span><span>Updated just now <span className="live-dot" /></span></div>
          </section>
          <footer className="footer">© 2026 HelpDesk Workspace <span>Made for better support experiences.</span></footer>
        </div>
      </main>

      {showCreate && <div className="modal-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) setShowCreate(false); }}><form className="modal" onSubmit={createTicket}>
        <div className="modal-head"><div><span className="eyebrow">SUPPORT REQUEST</span><h2>Create a ticket</h2><p>Tell us what you need help with.</p></div><button type="button" className="icon-button" aria-label="Close" onClick={() => setShowCreate(false)}><X /></button></div>
        <label>Ticket title<input required minLength="4" maxLength="100" placeholder="Briefly describe the issue" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} /></label>
        <div className="form-row"><label>Category<select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}><option>Technical issue</option><option>Account access</option><option>Hardware</option><option>Software</option><option>General</option></select></label><label>Priority<select value={form.priority} onChange={e => setForm({ ...form, priority: e.target.value })}><option>Low</option><option>Medium</option><option>High</option></select></label></div>
        <label>Description<textarea required minLength="10" rows="5" maxLength="1500" placeholder="Share details so the team can help…" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} /></label>
        {error && <div className="alert" role="alert">{error}</div>}<div className="modal-actions"><button type="button" className="outline-button" onClick={() => setShowCreate(false)}>Cancel</button><button className="primary" disabled={busy}>{busy ? "Submitting…" : "Submit ticket"}</button></div>
      </form></div>}

      {selectedTicket && <TicketDetails ticket={selectedTicket} onClose={() => setSelectedTicket(null)} isAdmin={user.role === "admin"} onUpdate={updateTicket} />}
      {showProfile && <div className="modal-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) setShowProfile(false); }}><section className="modal profile-modal"><div className="modal-head"><div><span className="eyebrow">ACCOUNT</span><h2>Profile details</h2><p>Your HelpDesk account information.</p></div><button className="icon-button" aria-label="Close" onClick={() => setShowProfile(false)}><X /></button></div><div className="profile-detail-avatar"><UserRound size={25} /></div><div className="profile-detail"><span>Name</span><strong>{user.name}</strong></div><div className="profile-detail"><span>Email</span><strong>{user.email}</strong></div><div className="profile-detail"><span>Role</span><strong>{user.role === "admin" ? "Administrator" : "Team member"}</strong></div><button className="primary full" onClick={() => setShowProfile(false)}>Close</button></section></div>}
    </div>
  );
}

function TicketDetails({ ticket, onClose, isAdmin, onUpdate }) {
  return <div className="modal-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) onClose(); }}><section className="modal detail-modal">
    <div className="modal-head"><div><span className="eyebrow">TICKET DETAILS · #{ticket.id.slice(0, 8)}</span><h2>{ticket.title}</h2><p>Created {dateLabel(ticket.createdAt)} by {ticket.requester}</p></div><button className="icon-button" aria-label="Close" onClick={onClose}><X /></button></div>
    <div className="detail-badges"><span className={`status ${statusClass(ticket.status)}`}>{ticket.status}</span><span className={`priority ${ticket.priority.toLowerCase()}`}><i />{ticket.priority} priority</span><span className="detail-category">{ticket.category}</span></div>
    <h3>Description</h3><p className="detail-description">{ticket.description}</p>
    <div className="detail-meta"><div><span>Requester</span><strong>{ticket.requester}</strong></div><div><span>Assigned to</span><strong>{ticket.assignedTo || "Unassigned"}</strong></div><div><span>Last updated</span><strong>{dateLabel(ticket.updatedAt || ticket.createdAt)}</strong></div></div>
    {isAdmin && <div className="admin-controls"><label>Update priority<select value={ticket.priority} onChange={e => onUpdate(ticket.id, { priority: e.target.value })}><option>Low</option><option>Medium</option><option>High</option></select></label><label>Assign to<input defaultValue={ticket.assignedTo || ""} placeholder="Team member name" onBlur={e => { if (e.target.value !== (ticket.assignedTo || "")) onUpdate(ticket.id, { assignedTo: e.target.value.trim() }); }} /></label></div>}
    <div className="modal-actions"><button className="outline-button" onClick={onClose}>Close</button>{isAdmin && <select className="status-select detail-status" aria-label="Update ticket status" value={ticket.status} onChange={e => onUpdate(ticket.id, { status: e.target.value })}><option>Open</option><option>In Progress</option><option>Resolved</option><option>Closed</option></select>}</div>
  </section></div>;
}

function Stat({ icon, label, value, note, tone }) {
  return <div className="stat-card"><div className={`stat-icon ${tone}`}>{icon}</div><div className="stat-label">{label}</div><div className="stat-value">{value}</div><div className="stat-note">{note}</div></div>;
}
