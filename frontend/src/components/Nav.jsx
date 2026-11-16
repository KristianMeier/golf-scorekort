// Nav.jsx
// Two links at the top: the scorecard and the Stableford page.
// Plain <a> links: clicking one simply loads the other page.
export default function Nav({ current }) {
  return (
    <nav className="nav">
      <a href="/" className={current === 'scorecard' ? 'active' : ''}>
        Scorekort
      </a>
      <a href="/stableford" className={current === 'stableford' ? 'active' : ''}>
        Stableford
      </a>
    </nav>
  );
}
