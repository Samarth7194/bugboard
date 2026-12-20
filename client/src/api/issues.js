export class ApiError extends Error {
  constructor(message, details) {
    super(message);
    this.details = details; // field -> message, present on validation errors
  }
}

async function request(path, { signal, method, body } = {}) {
  let res;
  try {
    res = await fetch(`/api/issues${path}`, {
      method,
      signal,
      headers: { 'Content-Type': 'application/json' },
      body: body && JSON.stringify(body),
    });
  } catch (err) {
    if (err.name === 'AbortError') throw err;
    throw new ApiError('Cannot reach the server. Is the API running?');
  }
  if (res.status === 204) return null;
  const data = await res.json().catch(() => null);
  // no JSON body means the request never reached our API (e.g. the dev proxy failed)
  if (!res.ok) throw new ApiError(data?.error?.message ?? 'Cannot reach the server. Is the API running?', data?.error?.details);
  return data;
}

export const listIssues = (filters, signal) => {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => value && params.set(key, value));
  return request(`?${params}`, { signal });
};
export const getStats = (signal) => request('/stats', { signal });
export const createIssue = (body) => request('', { method: 'POST', body });
export const updateIssue = (id, body) => request(`/${id}`, { method: 'PATCH', body });
export const deleteIssue = (id) => request(`/${id}`, { method: 'DELETE' });
