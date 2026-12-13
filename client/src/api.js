const BASE = '/api/incidents';

// Common function for all API requests
async function request(url, options = {}) {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    const err = new Error(data.message || 'Request failed');
    err.details = data.errors || [];
    throw err;
  }

  return data;
}

// Get all incidents with optional filters
export const getIncidents = (params = {}) => {
  const qs = new URLSearchParams(
    Object.entries(params).filter(([, v]) => v)
  ).toString();

  return request(qs ? `${BASE}?${qs}` : BASE);
};

// Create an incident
export const createIncident = (body) =>
  request(BASE, {
    method: 'POST',
    body: JSON.stringify(body),
  });

// Get one incident
export const getIncident = (id) =>
  request(`${BASE}/${id}`);

// Update incident details
export const updateIncident = (id, body) =>
  request(`${BASE}/${id}`, {
    method: 'PUT',
    body: JSON.stringify(body),
  });

// Update incident status
export const updateStatus = (id, status) =>
  request(`${BASE}/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  });

// Delete an incident
export const deleteIncident = (id) =>
  request(`${BASE}/${id}`, {
    method: 'DELETE',
  });