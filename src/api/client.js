const API_BASE_URL = (import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000').replace(/\/$/, '');

const TOKEN_KEY = 'taskflow_access_token';

export function getStoredToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setStoredToken(token) {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

async function parseError(response) {
  try {
    const data = await response.json();
    if (typeof data.detail === 'string') {
      return data.detail;
    }
    if (Array.isArray(data.detail) && data.detail.length > 0) {
      return data.detail.map((err) => err.msg || 'Validation error').join(', ');
    }
  } catch {
    // Ignore JSON parse errors on non-JSON responses
  }
  return `Request failed (${response.status})`;
}

async function request(path, options = {}) {
  const token = getStoredToken();
  const headers = new Headers(options.headers || {});

  if (token && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  if (options.body && !(options.body instanceof URLSearchParams) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const message = await parseError(response);
    const error = new Error(message);
    error.status = response.status;
    throw error;
  }

  if (response.status === 204) {
    return null;
  }

  return response.json();
}

export const authApi = {
  login(email, password) {
    const body = new URLSearchParams();
    body.set('username', email);
    body.set('password', password);
    return request('/users/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body,
    });
  },

  signup(payload) {
    return request('/users/signup', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  adminSignup(payload) {
    return request('/users/admin-signup', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  me() {
    return request('/users/me');
  },
};

export const tasksApi = {
  list() {
    return request('/tasks');
  },

  create(payload) {
    return request('/tasks', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  update(taskId, payload) {
    return request(`/tasks/${taskId}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  },

  remove(taskId) {
    return request(`/tasks/${taskId}`, {
      method: 'DELETE',
    });
  },

  removeAll() {
    return request('/tasks', {
      method: 'DELETE',
    });
  },
};

export const adminApi = {
  listRequests() {
    return request('/admin/requests');
  },

  reviewRequest(userId, approvalStatus) {
    return request(`/admin/requests/${userId}`, {
      method: 'PUT',
      body: JSON.stringify({ approval_status: approvalStatus }),
    });
  },
};
