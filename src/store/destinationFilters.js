export function destinationOptions(rows, key) {
  return [...new Set(rows.map(row => row[key]))].sort();
}

export function filterDestinations(rows, region, type, search = '') {
  const query = search.trim().toLowerCase();
  return rows.filter(row =>
    row.name.toLowerCase().includes(query) && (region === '' || row.region === region) && (type === '' || row.type === type));
}

export function findRequestedJourney(rows, slug) {
  return rows.find(journey => journey.id === slug) ?? null;
}
