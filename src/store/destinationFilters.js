export function destinationOptions(rows, key) {
  return [...new Set(rows.map(row => row[key]))].sort();
}

export function filterDestinations(rows, region, type, search = '') {
  const terms = search.trim().toLowerCase().split(/\s+/).filter(Boolean);
  return rows.filter(row => {
    const fields = [row.name, row.region, row.type].map(value => String(value ?? '').toLowerCase());
    return terms.every(term => fields.some(field => field.includes(term))) &&
      (region === '' || row.region === region) && (type === '' || row.type === type);
  });
}

export function findRequestedJourney(rows, slug) {
  return rows.find(journey => journey.id === slug) ?? null;
}

export function sortDestinations(rows, order) {
  if (order === 'name-asc' || order === 'name-desc') {
    const direction = order === 'name-asc' ? 1 : -1;
    return [...rows].sort((a, b) => direction * a.name.localeCompare(b.name, 'en', { sensitivity: 'base' }));
  }
  return rows;
}

export function countDestinationOptions(rows, key) {
  return rows.reduce((counts, row) => {
    counts.set(row[key], (counts.get(row[key]) ?? 0) + 1);
    return counts;
  }, new Map());
}
