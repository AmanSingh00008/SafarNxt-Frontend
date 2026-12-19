export function destinationOptions(rows, key) {
  return [...new Set(rows.map(row => row[key]))].sort();
}

export function filterDestinations(rows, region, type) {
  return rows.filter(row =>
    (region === '' || row.region === region) && (type === '' || row.type === type));
}
