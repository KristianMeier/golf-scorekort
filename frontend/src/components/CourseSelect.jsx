// CourseSelect.jsx
// The dropdown at the top where you pick a course.
export default function CourseSelect({ courses, value, onChange }) {
  return (
    <select
      className="course-select"
      value={value || ''}
      onChange={(event) => onChange(event.target.value)}
      aria-label="Vælg bane"
    >
      {courses.map((course) => (
        <option key={course.id} value={course.id}>
          {course.name}
        </option>
      ))}
    </select>
  );
}
