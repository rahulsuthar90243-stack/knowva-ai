export default function CitationCard({ c }) {
  return (
    <button className="cite-card">
      <div className="cite-top">
        <span><b className="blue-text">[{c.id}]</b> <b>{c.file}</b></span>
        <span className="mono muted small">{c.loc}</span>
      </div>
      <p className="cite-text">{c.text}</p>
      <div className="cite-bottom">
        <span className="green-text small">{c.match}% match</span>
        <span className="muted">↗</span>
      </div>
    </button>
  );
}
