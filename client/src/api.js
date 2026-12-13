async function request(path, options = {}) {
  const res = await fetch(path, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Request failed');
  return data;
}

export const api = {
  listGroups: () => request('/api/groups'),
  createGroup: (body) => request('/api/groups', { method: 'POST', body: JSON.stringify(body) }),
  getGroup: (id) => request(`/api/groups/${id}`),
  addExpense: (id, body) =>
    request(`/api/groups/${id}/expenses`, { method: 'POST', body: JSON.stringify(body) }),
};
