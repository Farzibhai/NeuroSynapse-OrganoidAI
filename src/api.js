
const API_BASE =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

async function apiRequest(endpoint) {
  const response = await fetch(`${API_BASE}${endpoint}`);

  if (!response.ok) {
    throw new Error(
      `API error: ${response.status} ${response.statusText}`
    );
  }

  return response.json();
}

export function getHealth() {
  return apiRequest("/api/health");
}

export function getSummary() {
  return apiRequest("/api/summary");
}

export function getMorphology() {
  return apiRequest("/api/morphology");
}

export async function analyzeImage(file, polarity = 'auto') {
  const formData = new FormData();

  formData.append('file', file);

  const response = await fetch(
    `${API_BASE}/api/image/analyze?polarity=${polarity}`,
    {
      method: 'POST',
      body: formData
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.detail || 'Image analysis failed');
  }

  return data;
}

export function getMeaDemo() {
  return apiRequest('/api/mea/demo');
}

export async function analyzeMea(file, thresholdMultiplier = 3) {
  const formData = new FormData();
  formData.append('file', file);

  const response = await fetch(
    `${API_BASE}/api/mea/analyze?threshold_multiplier=${thresholdMultiplier}`,
    {
      method: 'POST',
      body: formData
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.detail || 'MEA analysis failed');
  }

  return data;
}

export async function searchResearch(query, limit = 10) {
  const params = new URLSearchParams({
    q: query,
    limit: String(limit)
  });

  const response = await fetch(
    `${API_BASE}/api/research/search?${params.toString()}`
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.detail || "Research search failed."
    );
  }

  return data;
}
