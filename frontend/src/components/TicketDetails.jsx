import { X } from "lucide-react";
import Comments from "./Comments";
import { STATUSES, PRIORITIES, dateLabel, statusClass } from "../constants";

export default function TicketDetails({ ticket, onClose, isAdmin, onUpdate, onComment, onDelete }) {
  return <div className="modal-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) onClose(); }}><section className="modal detail-modal">
    <div className="modal-head"><div><span className="eyebrow">TICKET DETAILS · #{ticket.id.slice(0, 8)}</span><h2>{ticket.title}</h2><p>Created {dateLabel(ticket.createdAt)} by {ticket.requester}</p></div><button className="icon-button" aria-label="Close" onClick={onClose}><X /></button></div>
    <div className="detail-badges"><span className={`status ${statusClass(ticket.status)}`}>{ticket.status}</span><span className={`priority ${ticket.priority.toLowerCase()}`}><i />{ticket.priority} priority</span><span className="detail-category">{ticket.category}</span></div>
    <h3>Description</h3><p className="detail-description">{ticket.description}</p>
    <Comments key={ticket.id} comments={ticket.comments} onAdd={text => onComment(ticket.id, text)} />
    <div className="detail-meta"><div><span>Requester</span><strong>{ticket.requester}</strong></div><div><span>Assigned to</span><strong>{ticket.assignedTo || "Unassigned"}</strong></div><div><span>Last updated</span><strong>{dateLabel(ticket.updatedAt || ticket.createdAt)}</strong></div></div>
    {isAdmin && <div className="admin-controls"><label>Update priority<select value={ticket.priority} onChange={e => onUpdate(ticket.id, { priority: e.target.value })}><option>Low</option><option>Medium</option><option>High</option></select></label><label>Assign to<input defaultValue={ticket.assignedTo || ""} placeholder="Team member name" onBlur={e => { if (e.target.value !== (ticket.assignedTo || "")) onUpdate(ticket.id, { assignedTo: e.target.value.trim() }); }} /></label></div>}
    <div className="modal-actions">{isAdmin && <button className="outline-button danger" onClick={() => onDelete(ticket.id)}>Delete</button>}<button className="outline-button" onClick={onClose}>Close</button>{isAdmin && <select className="status-select detail-status" aria-label="Update ticket status" value={ticket.status} onChange={e => onUpdate(ticket.id, { status: e.target.value })}>{STATUSES.map(s => <option key={s}>{s}</option>)}</select>}</div>
  </section></div>;
}
