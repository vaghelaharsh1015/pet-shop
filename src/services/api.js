const API_BASE = import.meta.env.VITE_API_URL || '/api';

// Helper for sending API requests with JSON & Bearer Token
async function request(endpoint, options = {}) {
  const token = localStorage.getItem('petshop_token');
  
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const config = {
    ...options,
    headers,
  };

  const response = await fetch(`${API_BASE}${endpoint}`, config);
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const errorMsg = data?.message || `Request failed with status ${response.status}`;
    throw new Error(errorMsg);
  }

  return data;
}

export const authAPI = {
  register: (userData) =>
    request('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    }),

  login: (credentials) =>
    request('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    }),

  logout: () =>
    request('/auth/logout', {
      method: 'POST',
    }),

  getProfile: () => request('/auth/profile'),

  updateProfile: (profileData) =>
    request('/auth/profile', {
      method: 'PUT',
      body: JSON.stringify(profileData),
    }),
};

export const productAPI = {
  getAll: (params = {}) => {
    const query = new URLSearchParams();
    if (params.category && params.category !== 'All') query.append('category', params.category);
    if (params.search) query.append('search', params.search);
    if (params.sale) query.append('sale', 'true');
    if (params.featured) query.append('featured', 'true');
    if (params.sort) query.append('sort', params.sort);
    if (params.limit) query.append('limit', params.limit);

    const queryString = query.toString() ? `?${query.toString()}` : '';
    return request(`/products${queryString}`);
  },

  getById: (id) => request(`/products/${id}`),

  createReview: (productId, reviewData) =>
    request(`/products/${productId}/reviews`, {
      method: 'POST',
      body: JSON.stringify(reviewData),
    }),
};

export const orderAPI = {
  create: (orderData) =>
    request('/orders', {
      method: 'POST',
      body: JSON.stringify(orderData),
    }),

  getMyOrders: () => request('/orders/myorders'),

  getById: (id) => request(`/orders/${id}`),

  cancel: (id) =>
    request(`/orders/${id}/cancel`, {
      method: 'PUT',
    }),
};

export const contactAPI = {
  sendMessage: (messageData) =>
    request('/contact', {
      method: 'POST',
      body: JSON.stringify(messageData),
    }),
};

export default {
  auth: authAPI,
  products: productAPI,
  orders: orderAPI,
  contact: contactAPI,
};
