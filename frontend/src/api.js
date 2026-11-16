// api.js
// All calls to the backend live here. Each function returns the JSON answer.

async function request(url, options) {
  const response = await fetch(url, options);
  if (!response.ok) {
    throw new Error(`Request failed: ${response.status}`);
  }
  return response.json();
}

// List of all courses (for the dropdown).
export function getCourses() {
  return request('/api/courses');
}

// One course with its 18 holes.
export function getCourse(id) {
  return request(`/api/courses/${id}`);
}

// All strokes for one course: { players: [...], scores: { Karsten: { "1": 5 } } }
export function getScores(id) {
  return request(`/api/courses/${id}/scores`);
}

// Save the strokes for one player on one hole (strokes = null clears it).
export function saveScore(id, player, hole, strokes) {
  return request(`/api/courses/${id}/scores`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ player, hole, strokes }),
  });
}
