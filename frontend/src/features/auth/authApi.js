import { http } from '../../lib/http.js';

export const authApi = {
  register: (data) => http('/auth/register', { method: 'POST', body: data }),
  login: (data) => http('/auth/login', { method: 'POST', body: data }),
  me: () => http('/auth/me'),
};
