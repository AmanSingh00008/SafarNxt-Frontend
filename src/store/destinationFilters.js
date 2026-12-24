export function destinationOptions(rows, key) {
  return [...new Set(rows.map(row => row[key]))].sort();
}

export function filterDestinations(rows, region, type, search = '') {
  const normalize = value => String(value ?? '').normalize('NFKD').replace(/\p{M}/gu, '').toLocaleLowerCase('en');
  const terms = normalize(search).trim().split(/\s+/).filter(Boolean);
  return rows.filter(row => {
    const fields = [row.name, row.region, row.type, row.season, row.blurb].map(normalize);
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

export function parseCatalogParams(params, rows) {
  const region = params.get('region') ?? '';
  const type = params.get('type') ?? '';
  const order = params.get('sort') ?? 'featured';
  return {
    region: destinationOptions(rows, 'region').includes(region) ? region : '',
    type: destinationOptions(rows, 'type').includes(type) ? type : '',
    search: (params.get('q') ?? '').slice(0, 120),
    order: ['name-asc','name-desc'].includes(order) ? order : 'featured',
  };
}
export function updateCatalogParams(params,key,value) {
  const next = new URLSearchParams(params);
  if (!value || (key === 'sort' && value === 'featured')) next.delete(key);
  else next.set(key, value);
  return next;
}

export function catalogFilterSummary({region,type,search,order}) {
  const summary=[];
  if(region) summary.push(region);
  if(type) summary.push(type);
  if(search.trim()) summary.push('Search: '+search.trim());
  if(order==='name-asc') summary.push('Name A–Z');
  if(order==='name-desc') summary.push('Name Z–A');
  return summary;
}
