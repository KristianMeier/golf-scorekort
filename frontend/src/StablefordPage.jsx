// StablefordPage.jsx
// The /stableford page: same course dropdown, but instead of typing strokes
// it shows each player's Stableford points, worked out from their handicap.
import { Fragment, useEffect, useState } from 'react';
import { getCourses, getCourse, getScores } from './api.js';
import { HANDICAPS } from './handicaps.js';
import { playingHandicap, strokesReceived, stablefordPoints } from './stableford.js';
import { loadLastCourse, storeLastCourse } from './lastCourse.js';
import CourseSelect from './components/CourseSelect.jsx';
import Nav from './components/Nav.jsx';

// Work out everything for one player on one course:
// playing handicap, and for every hole: strokes received, strokes taken, points.
function playerResult(player, course, playerScores) {
  const hcp = playingHandicap(HANDICAPS[player], course);
  const holes = course.holes.map((h) => {
    const received = strokesReceived(hcp, h.si);
    const strokes = playerScores[h.hole] || null;
    return { hole: h.hole, received, strokes, points: stablefordPoints(h.par, received, strokes) };
  });

  // Add up the points (holes without a score count as 0).
  const sum = (list) => list.reduce((total, h) => total + (h.points || 0), 0);
  return {
    player,
    handicapIndex: HANDICAPS[player],
    hcp,
    holes,
    out: sum(holes.slice(0, 9)),
    in: sum(holes.slice(9)),
    total: sum(holes),
    played: holes.filter((h) => h.strokes).length,
  };
}

// Show a handicap index the Danish way: 15.8 -> "15,8"
const danish = (number) => String(number).replace('.', ',');

export default function StablefordPage() {
  const [courses, setCourses] = useState([]);
  const [courseId, setCourseId] = useState(null);
  const [course, setCourse] = useState(null);
  const [players, setPlayers] = useState([]);
  const [scores, setScores] = useState({});
  const [status, setStatus] = useState('');

  // 1. Load the list of courses when the page opens.
  useEffect(() => {
    getCourses()
      .then((list) => {
        setCourses(list);
        const last = loadLastCourse();
        setCourseId(list.find((c) => c.id === last) ? last : list[0].id);
      })
      .catch(() => setStatus('Kunne ikke hente baner'));
  }, []);

  // 2. Load holes and scores when a course is chosen.
  useEffect(() => {
    if (!courseId) return;
    storeLastCourse(courseId);
    setCourse(null);
    Promise.all([getCourse(courseId), getScores(courseId)])
      .then(([courseData, scoreData]) => {
        setCourse(courseData);
        setPlayers(scoreData.players);
        setScores(scoreData.scores);
        setStatus('');
      })
      .catch(() => setStatus('Kunne ikke hente scorekort'));
  }, [courseId]);

  function refreshScores() {
    setStatus('Henter…');
    getScores(courseId)
      .then((scoreData) => {
        setScores(scoreData.scores);
        setStatus('Opdateret');
      })
      .catch(() => setStatus('Kunne ikke hente'));
  }

  // Results for each player, and a copy sorted with the most points first.
  const results = course
    ? players.map((p) => playerResult(p, course, scores[p] || {}))
    : [];
  const ranking = [...results].sort((a, b) => b.total - a.total);

  // The header row with the player names. Shown at the top and again above
  // hole 10, so you can see the names when you scroll on a phone.
  const headRow = (
    <tr>
      <th>Hul</th>
      <th>Par</th>
      <th>SI</th>
      {results.map((r) => (
        <th key={r.player}>{r.player}</th>
      ))}
    </tr>
  );

  return (
    <main>
      <header>
        <Nav current="stableford" />
        <h1>⛳ Stableford</h1>
        <CourseSelect courses={courses} value={courseId} onChange={setCourseId} />
      </header>

      {course ? (
        <>
          <p className="course-info">
            {course.tee} · Par {course.par} · CR {danish(course.courseRating)} · Slope{' '}
            {course.slope}
          </p>

          {/* Leaderboard: most points first */}
          <ol className="leaderboard">
            {ranking.map((r) => (
              <li key={r.player}>
                <span className="lb-name">
                  {r.player}
                  <small>
                    hcp {danish(r.handicapIndex)} · spillehcp {r.hcp}
                    {r.played < 18 ? ` · ${r.played} huller` : ''}
                  </small>
                </span>
                <span className="lb-points">{r.total} p</span>
              </li>
            ))}
          </ol>

          {/* Points per hole */}
          <div className="table-wrap">
            <table>
              <thead>{headRow}</thead>
              <tbody>
                {course.holes.map((h, index) => (
                  // Fragment = a group of rows without an extra HTML element.
                  <Fragment key={h.hole}>
                    <tr>
                      <td className="hole">{h.hole}</td>
                      <td>{h.par}</td>
                      <td className="muted">{h.si}</td>
                      {results.map((r) => {
                        const cell = r.holes[index];
                        return (
                          <td key={r.player} className="pts-cell">
                            <span className={`pts pts-${cell.points ?? 'none'}`}>
                              {cell.points ?? '–'}
                            </span>
                            <small>
                              {cell.strokes ? `${cell.strokes} slag ` : ''}
                              {'•'.repeat(cell.received)}
                            </small>
                          </td>
                        );
                      })}
                    </tr>
                    {h.hole === 9 && (
                      <>
                        <tr className="sum">
                          <td colSpan={3}>Ud</td>
                          {results.map((r) => (
                            <td key={r.player}>{r.out}</td>
                          ))}
                        </tr>
                        {headRow /* the names again above hole 10 */}
                      </>
                    )}
                  </Fragment>
                ))}
                <tr className="sum">
                  <td colSpan={3}>Ind</td>
                  {results.map((r) => (
                    <td key={r.player}>{r.in}</td>
                  ))}
                </tr>
                <tr className="sum vs-par">
                  <td colSpan={3}>Total</td>
                  {results.map((r) => (
                    <td key={r.player}>{r.total}</td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>

          <div className="toolbar">
            <button onClick={refreshScores}>Hent nyeste scores</button>
            <span className="status">{status}</span>
          </div>

          <p className="note">
            Spillehandicap = hcp × slope / 113 + (CR − par), afrundet (100 %). Hver • er et
            ekstra slag på hullet. Point: netto par = 2, netto birdie = 3, netto bogey = 1.
            Scores tastes på scorekort-siden.
          </p>
        </>
      ) : (
        <p className="status">{status || 'Henter…'}</p>
      )}
    </main>
  );
}
