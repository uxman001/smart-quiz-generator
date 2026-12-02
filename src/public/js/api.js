async function request(path, options = {}) {
  const res = await fetch(path, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

export const api = {
  getMeta: () => request('/api/meta'),
  getQuestions: (params = {}) => {
    const query = new URLSearchParams();
    if (params.topic) query.set('topic', params.topic);
    if (params.difficulty) query.set('difficulty', params.difficulty);
    const qs = query.toString();
    return request(`/api/questions${qs ? `?${qs}` : ''}`);
  },
  addQuestions: (questions) =>
    request('/api/questions', {
      method: 'POST',
      body: JSON.stringify({ questions })
    }),
  deleteQuestion: (id) =>
    request(`/api/questions/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  generateQuiz: (payload) =>
    request('/api/quizzes/generate', {
      method: 'POST',
      body: JSON.stringify(payload)
    }),
  generateFromNotes: (payload) =>
    request('/api/quizzes/from-notes', {
      method: 'POST',
      body: JSON.stringify(payload)
    }),
  getSavedQuizzes: () => request('/api/saved-quizzes'),
  saveQuizTemplate: (quiz) =>
    request('/api/saved-quizzes', {
      method: 'POST',
      body: JSON.stringify(quiz)
    }),
  deleteSavedQuiz: (id) =>
    request(`/api/saved-quizzes/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  submitAttempt: (payload) =>
    request('/api/attempts/submit', {
      method: 'POST',
      body: JSON.stringify(payload)
    }),
  getAttempt: (id) => request(`/api/attempts/${encodeURIComponent(id)}`),
  deleteAttempt: (id) =>
    request(`/api/attempts/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  getAnalytics: () => request('/api/analytics')
};
