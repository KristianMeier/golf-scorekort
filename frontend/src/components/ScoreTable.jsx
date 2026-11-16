// ScoreTable.jsx
// The scorecard table: one row per hole, one input column per player,
// plus Out (1-9), In (10-18), Total and "vs. par" rows at the bottom.

// Add up the strokes for a list of holes. Empty cells are skipped.
function sumStrokes(playerScores, holes) {
  return holes.reduce((sum, h) => sum + (playerScores[h.hole] || 0), 0);
}

// Result compared to par, counting only the holes that have a score.
// Example: 87 strokes on a par 71 course -> "+16". Even par -> "E".
function vsPar(playerScores, holes) {
  const played = holes.filter((h) => playerScores[h.hole]);
  if (played.length === 0) return '';
  const diff = sumStrokes(playerScores, played) - played.reduce((s, h) => s + h.par, 0);
  if (diff === 0) return 'E';
  return diff > 0 ? `+${diff}` : String(diff);
}

// A CSS class that colours a score compared to the hole's par.
function scoreClass(strokes, par) {
  if (!strokes) return '';
  if (strokes < par) return 'under';
  if (strokes === par) return 'par';
  if (strokes === par + 1) return 'bogey';
  return 'over';
}

export default function ScoreTable({ course, players, scores, onScoreChange }) {
  const front = course.holes.filter((h) => h.hole <= 9); // holes 1-9
  const back = course.holes.filter((h) => h.hole >= 10); // holes 10-18
  const parOf = (holes) => holes.reduce((s, h) => s + h.par, 0);
  const metersOf = (holes) => holes.reduce((s, h) => s + h.meters, 0);

  // Read what was typed and turn it into a number (or null if empty).
  function handleInput(player, hole, text) {
    const digits = text.replace(/\D/g, '').slice(0, 2); // only numbers, max 2
    const strokes = digits === '' ? null : Number(digits);
    if (strokes !== null && (strokes < 1 || strokes > 20)) return; // ignore nonsense
    onScoreChange(player, hole, strokes);
  }

  // One row per hole with an input box for each player.
  function holeRow(h) {
    return (
      <tr key={h.hole}>
        <td className="hole">{h.hole}</td>
        <td>{h.par}</td>
        <td className="muted">{h.si}</td>
        <td className="muted">{h.meters}</td>
        {players.map((player) => {
          const strokes = scores[player]?.[h.hole] ?? null;
          return (
            <td key={player}>
              <input
                className={`score ${scoreClass(strokes, h.par)}`}
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                value={strokes ?? ''}
                onChange={(e) => handleInput(player, h.hole, e.target.value)}
                aria-label={`${player} hul ${h.hole}`}
              />
            </td>
          );
        })}
      </tr>
    );
  }

  // A sum row (Ud / Ind / Total).
  function sumRow(label, holes) {
    return (
      <tr className="sum">
        <td>{label}</td>
        <td>{parOf(holes)}</td>
        <td></td>
        <td className="muted">{metersOf(holes)}</td>
        {players.map((player) => (
          <td key={player}>{sumStrokes(scores[player] || {}, holes) || ''}</td>
        ))}
      </tr>
    );
  }

  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Hul</th>
            <th>Par</th>
            <th>SI</th>
            <th>m</th>
            {players.map((player) => (
              <th key={player}>{player}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {front.map(holeRow)}
          {sumRow('Ud', front)}
          {back.map(holeRow)}
          {sumRow('Ind', back)}
          {sumRow('Total', course.holes)}
          <tr className="sum vs-par">
            <td colSpan={4}>+/- par</td>
            {players.map((player) => (
              <td key={player}>{vsPar(scores[player] || {}, course.holes)}</td>
            ))}
          </tr>
        </tbody>
      </table>
    </div>
  );
}
