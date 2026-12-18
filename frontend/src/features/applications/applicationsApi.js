import { http } from '../../lib/http.js';

export const applicationsApi = {
  list: (query) => http('/applications', { query }),
  stats: () => http('/applications/stats'),
  create: (data) => http('/applications', { method: 'POST', body: data }),
  update: (id, data) => http(`/applications/${id}`, { method: 'PATCH', body: data }),
  remove: (id) => http(`/applications/${id}`, { method: 'DELETE' }),
};
