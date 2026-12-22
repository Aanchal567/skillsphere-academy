const BASE = (import.meta.env.VITE_API_URL || 'https://server-gamma-azure-31.vercel.app').trim().replace(/\/+$/, '');
const TOKEN_KEY = 'ss_token';

export const getToken = () => {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
};
export const setToken = (t) => {
  try {
    if (t) localStorage.setItem(TOKEN_KEY, t);
    else localStorage.removeItem(TOKEN_KEY);
  } catch {
    /* storage unavailable */
  }
};

// Uploaded thumbnails come back as "/uploads/xyz.jpg"; make them absolute if the API is on another origin.
export const assetUrl = (url) => (url && url.startsWith('/uploads') ? `${BASE}${url}` : url);

export class ApiError extends Error {
  constructor(message, status, errors) {
    super(message);
    this.status = status;
    this.errors = errors;
  }
}

async function request(path, { method = 'GET', body, formData } = {}) {
  const headers = {};
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body) headers['Content-Type'] = 'application/json';

  let res;
  try {
    res = await fetch(`${BASE}/api${path}`, {
      method,
      headers,
      body: formData || (body ? JSON.stringify(body) : undefined),
    });
  } catch {
    throw new ApiError('Cannot reach the server. Check your connection and try again.', 0);
  }

  let data = null;
  try {
    data = await res.json();
  } catch {
    /* non-JSON response */
  }

  if (!res.ok) {
    if (res.status === 401 && token) {
      // expired / invalid session
      setToken(null);
      window.dispatchEvent(new Event('auth:logout'));
    }
    throw new ApiError(data?.message || `Request failed (${res.status})`, res.status, data?.errors);
  }
  return data;
}

const qs = (params = {}) => {
  const p = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '' && v !== 'All') p.set(k, v);
  });
  const s = p.toString();
  return s ? `?${s}` : '';
};

export const api = {
  // auth
  register: (b) => request('/auth/register', { method: 'POST', body: b }),
  login: (b) => request('/auth/login', { method: 'POST', body: b }),
  me: () => request('/auth/me'),

  // courses (public)
  courses: (params) => request(`/courses${qs(params)}`),
  categories: () => request('/courses/categories'),
  course: (idOrSlug) => request(`/courses/${idOrSlug}`),

  // student
  updateProfile: (b) => request('/students/profile', { method: 'PUT', body: b }),
  changePassword: (b) => request('/students/password', { method: 'PUT', body: b }),
  myEnrollments: () => request('/enrollments/mine'),
  courseContent: (courseId) => request(`/enrollments/${courseId}/content`),

  // payments
  paymentConfig: () => request('/payments/config'),
  createOrder: (courseId) => request('/payments/create-order', { method: 'POST', body: { courseId } }),
  verifyPayment: (b) => request('/payments/verify', { method: 'POST', body: b }),

  // public forms
  subscribe: (email) => request('/newsletter', { method: 'POST', body: { email } }),
  contact: (b) => request('/contact', { method: 'POST', body: b }),

  // admin
  admin: {
    stats: () => request('/admin/stats'),
    payments: () => request('/admin/payments'),
    messages: () => request('/admin/messages'),
    courses: () => request('/admin/courses'),
    course: (id) => request(`/admin/courses/${id}`),
    createCourse: (b) => request('/admin/courses', { method: 'POST', body: b }),
    updateCourse: (id, b) => request(`/admin/courses/${id}`, { method: 'PUT', body: b }),
    deleteCourse: (id) => request(`/admin/courses/${id}`, { method: 'DELETE' }),
    liveClasses: (courseId) => request(`/admin/courses/${courseId}/classes`),
    addLiveClasses: (courseId, b) => request(`/admin/courses/${courseId}/classes`, { method: 'POST', body: b }),
    updateLiveClass: (courseId, classId, b) => request(`/admin/courses/${courseId}/classes/${classId}`, { method: 'PUT', body: b }),
    deleteLiveClass: (courseId, classId) => request(`/admin/courses/${courseId}/classes/${classId}`, { method: 'DELETE' }),
    upload: (file) => {
      const fd = new FormData();
      fd.append('image', file);
      return request('/admin/upload', { method: 'POST', formData: fd });
    },
    students: (search) => request(`/admin/students${qs({ search })}`),
    updateStudent: (id, b) => request(`/admin/students/${id}`, { method: 'PUT', body: b }),
    deleteStudent: (id) => request(`/admin/students/${id}`, { method: 'DELETE' }),
    enrollments: (course) => request(`/admin/enrollments${qs({ course })}`),
  },
};
