import { apiRequest } from './client.js';

export function getResumes() {
  return apiRequest('/resumes');
}

export function uploadResume(file) {
  const formData = new FormData();
  formData.append('resume', file);
  return apiRequest('/resumes', { method: 'POST', body: formData });
}

export function deleteResume(id) {
  return apiRequest(`/resumes/${id}`, { method: 'DELETE' });
}
