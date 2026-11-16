// App.jsx
// The whole page: a dropdown to pick a course and the scorecard below it.
import { useEffect, useState } from 'react';
import { getCourses, getCourse, getScores, saveScore } from './api.js';
import CourseSelect from './components/CourseSelect.jsx';
import ScoreTable from './components/ScoreTable.jsx';

// Remember the last chosen course in the browser (nice when you reopen the page).
function loadLastCourse() {
  try {
    return localStorage.getItem('lastCourse');
  } catch {
    return null;
  }
}
function storeLastCourse(id) {
  try {
    localStorage.setItem('lastCourse', id);
  } catch {
    // Not important if this fails.
  }
}

export default function App() {
  const [courses, setCourses] = useState([]); // list for the dropdown
  const [courseId, setCourseId] = useState(null); // chosen course id
  const [course, setCourse] = useState(null); // chosen course with holes
  const [players, setPlayers] = useState([]);
  const [scores, setScores] = useState({}); // { Karsten: { "1": 5 }, ... }
  const [status, setStatus] = useState(''); // small text: "Gemt", "Fejl" ...

  // 1. When the page opens: load the list of courses.
  useEffect(() => {
    getCourses()
      .then((list) => {
        setCourses(list);
        const last = loadLastCourse();
        const start = list.find((c) => c.id === last) ? last : list[0].id;
        setCourseId(start);
      })
      .catch(() => setStatus('Kunne ikke hente baner'));
  }, []);

  // 2. When a course is chosen: load its holes and scores.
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

  // Fetch the newest scores again (to see what the others typed).
  function refreshScores() {
    setStatus('Henter…');
    getScores(courseId)
      .then((scoreData) => {
        setScores(scoreData.scores);
        setStatus('Opdateret');
      })
      .catch(() => setStatus('Kunne ikke hente'));
  }

  // 3. When someone types a score: show it at once, then save it.
  function handleScoreChange(player, hole, strokes) {
    setScores((old) => ({
      ...old,
      [player]: { ...old[player], [hole]: strokes },
    }));
    setStatus('Gemmer…');
    saveScore(courseId, player, hole, strokes)
      .then(() => setStatus('Gemt ✓'))
      .catch(() => setStatus('Fejl: ikke gemt!'));
  }

  return (
    <main>
      <header>
        <h1>⛳ Scorekort</h1>
        <CourseSelect courses={courses} value={courseId} onChange={setCourseId} />
      </header>

      {course ? (
        <>
          <p className="course-info">
            {course.tee} · Par {course.par} · CR {String(course.courseRating).replace('.', ',')} ·
            Slope {course.slope}
          </p>

          <ScoreTable
            course={course}
            players={players}
            scores={scores}
            onScoreChange={handleScoreChange}
          />

          <div className="toolbar">
            <button onClick={refreshScores}>Hent nyeste scores</button>
            <span className="status">{status}</span>
          </div>

          <p className="note">
            ⚠️ Tjek altid par og SI mod det fysiske scorekort i klubben. {course.note}
          </p>
        </>
      ) : (
        <p className="status">{status || 'Henter…'}</p>
      )}
    </main>
  );
}
