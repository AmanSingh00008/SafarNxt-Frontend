export const travelMonths = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

export function isSeasonMonth(season, month) {
  if (!month) return true;
  const index = travelMonths.indexOf(month);
  const range = String(season ?? '').trim().split(/\s*[—–-]\s*/);
  const start = travelMonths.indexOf(range[0]);
  const end = travelMonths.indexOf(range[1] ?? range[0]);
  if (index < 0 || start < 0 || end < 0 || range.length > 2) return false;
  return start <= end ? index >= start && index <= end : index >= start || index <= end;
}

// Count matching journeys in each month after applying all non-month facets.
export function countTravelMonths(rows) {
  return new Map(travelMonths.map(month => [month, rows.filter(row => isSeasonMonth(row.season, month)).length]));
}

export function destinationOptions(rows, key) {
  return [...new Set(rows.map(row => row[key]))].sort();
}

export function filterDestinations(rows, region, type, search = '', month = '') {
  // Treat typography variants in catalog copy and typed queries consistently.
  const normalize = value => String(value ?? '').normalize('NFKD')
    .replace(/\p{M}/gu, '')
    .replace(/[’‘'\p{Pd}]/gu, ' ')
    .toLocaleLowerCase('en');
  const terms = normalize(search).trim().split(/\s+/).filter(Boolean);
  return rows.filter(row => {
    if ((region !== '' && row.region !== region) || (type !== '' && row.type !== type) ||
        !isSeasonMonth(row.season, month)) return false;
    if (!terms.length) return true;
    const fields = [row.name, row.region, row.type, row.season, row.blurb].map(normalize);
    return terms.every(term => fields.some(field => field.includes(term)));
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
    ...(travelMonths.includes(params.get('month')) ? {month: params.get('month')} : {}),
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

export function clearCatalogParams(params) {
  const next = new URLSearchParams(params);
  for (const key of ['region','type','q','sort','month']) next.delete(key);
  return next;
}

export function catalogFilterSummary({region,type,search,order,month}) {
  const summary=[];
  if(region) summary.push(region);
  if(type) summary.push(type);
  if(month) summary.push('Travel month: '+month);
  if(search.trim()) summary.push('Search: '+search.trim());
  if(order==='name-asc') summary.push('Name A–Z');
  if(order==='name-desc') summary.push('Name Z–A');
  return summary;
}

export function relatedJourneys(rows, current, limit = 2, preferredMonth = '') {
  if (!current || !Number.isInteger(limit) || limit < 1) return [];
  const currentMonths = travelMonths.filter(month => isSeasonMonth(current.season, month));
  const monthRequested = travelMonths.includes(preferredMonth);
  const rank = row => ({
    month: Number(monthRequested && isSeasonMonth(row.season, preferredMonth)),
    similarity: Number(row.type === current.type) + Number(row.region === current.region) * 2,
    seasonOverlap: currentMonths.filter(month => isSeasonMonth(row.season, month)).length
  });
  const candidates = rows.filter(row => row.id !== current.id).map(row => ({row, ...rank(row)}));
  // Honor the travel month from the catalog; where the date fits equally well,
  // prefer geographic/type similarity and then shared travel seasons.
  return candidates.sort((a,b) => b.month - a.month ||
    b.similarity - a.similarity || b.seasonOverlap - a.seasonOverlap)
    .slice(0,limit).map(candidate => candidate.row);
}

export function catalogReturnSearch(params, rows) {
  const { region, type, search, order, month } = parseCatalogParams(params, rows);
  const next = new URLSearchParams();
  for (const [key, value] of [['region', region], ['type', type], ['q', search], ['month', month], ['sort', order]]) {
    if (value && !(key === 'sort' && value === 'featured')) next.set(key, value);
  }
  const query = next.toString();
  return query ? '?' + query : '';
}
