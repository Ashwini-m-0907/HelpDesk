import { useState } from "react";
import { dateLabel } from "../constants";

export default function Comments({ comments = [], onAdd }) {
  const [text, setText] = useState("");
  async function submit(event) {
    event.preventDefault();
    if (text.trim() && await onAdd(text.trim())) setText("");
  }
  return <div className="comments">
    <h3>Comments ({comments.length})</h3>
    {comments.map(c => <div className="comment" key={c.id}><strong>{c.author}{c.role === "admin" && " · Support"}</strong><small>{dateLabel(c.createdAt)}</small><p>{c.text}</p></div>)}
    <form onSubmit={submit}>
      <input aria-label="New comment" maxLength="500" placeholder="Write a reply…" value={text} onChange={e => setText(e.target.value)} />
      <button className="primary" disabled={!text.trim()}>Send</button>
    </form>
  </div>;
}
