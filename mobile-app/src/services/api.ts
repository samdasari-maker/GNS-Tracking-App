const API_URL = 'http://localhost:3000/api';

export async function fetchWaypoints() {
  const res = await fetch(`${API_URL}/waypoints`);
  return res.json();
}

export async function fetchTracks() {
  const res = await fetch(`${API_URL}/tracks`);
  return res.json();
}

export async function fetchSoldiers() {
  const res = await fetch(`${API_URL}/soldiers`);
  return res.json();
}
