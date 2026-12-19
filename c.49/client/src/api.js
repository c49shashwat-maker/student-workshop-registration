import axios from 'axios';

const baseURL = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(
  /\/+$/,
  ''
);

export const apiClient = axios.create({
  baseURL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

/**
 * Extract a user-friendly error message from an Axios error.
 */
export function getErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  if (error?.response?.data?.message) {
    return error.response.data.message;
  }
  if (error?.message) {
    return error.message;
  }
  return fallback;
}

export async function fetchWorkshops() {
  const { data } = await apiClient.get('/api/workshops');
  return data.data;
}

export async function createWorkshop(payload) {
  const { data } = await apiClient.post('/api/workshops', payload);
  return data;
}

export async function deleteWorkshop(workshopId) {
  const { data } = await apiClient.delete(`/api/workshops/${workshopId}`);
  return data;
}

export async function registerStudent(workshopId, payload) {
  const { data } = await apiClient.post(`/api/workshops/${workshopId}/register`, payload);
  return data;
}

export async function fetchWorkshopRegistrations(workshopId) {
  const { data } = await apiClient.get(`/api/workshops/${workshopId}/registrations`);
  return data.data;
}
