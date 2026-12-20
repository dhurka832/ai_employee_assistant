export async function apiRequest(url, options = {}) {
  const token = localStorage.getItem('auth_token');
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let response;
  try {
    response = await fetch(url, { ...options, headers });
  } catch {
    throw new Error('Cannot connect to server. Please make sure the backend is running on port 8000.');
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    if (response.status >= 502 && !data.detail) {
      throw new Error('Backend server is unreachable. Start FastAPI on port 8000 and try again.');
    }
    const error = new Error(data.detail || 'Request failed');
    error.status = response.status;
    throw error;
  }

  return data;
}
