// lastCourse.js
// Remember the last chosen course in the browser, so both pages open on it.
// Wrapped in try/catch because some browsers (private mode) block storage.

export function loadLastCourse() {
  try {
    return localStorage.getItem('lastCourse');
  } catch {
    return null;
  }
}

export function storeLastCourse(id) {
  try {
    localStorage.setItem('lastCourse', id);
  } catch {
    // Not important if this fails.
  }
}
