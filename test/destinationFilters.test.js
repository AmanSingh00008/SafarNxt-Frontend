import assert from 'node:assert/strict';
import { test } from 'node:test';
import { destinationOptions, filterDestinations, findRequestedJourney, sortDestinations, countDestinationOptions, parseCatalogParams, updateCatalogParams, catalogFilterSummary, isSeasonMonth, countTravelMonths, relatedJourneys, catalogReturnSearch, clearCatalogParams } from '../src/store/destinationFilters.js';

const rows = [
  { id: 'raj', name: 'Rajasthan', region: 'India', type: 'Heritage' },
  { id: 'amalfi', name: 'Amalfi Coast', region: 'Europe', type: 'Coastal' },
  { id: 'goa', name: 'Goa', region: 'India', type: 'Coastal' },
];

test('exposes all catalog types and lets either facet be cleared independently', () => {
  assert.deepEqual(destinationOptions(rows, 'type'), ['Coastal', 'Heritage']);
  assert.deepEqual(filterDestinations(rows, 'India', 'Coastal'), [rows[2]]);
  assert.deepEqual(filterDestinations(rows, 'India', ''), [rows[0], rows[2]]);
  assert.deepEqual(filterDestinations(rows, '', 'Coastal'), [rows[1], rows[2]]);
});

test('searches destination names case-insensitively within selected facets', () => {
  assert.deepEqual(filterDestinations(rows, 'Europe', '', ' AMALFI '), [rows[1]]);
  assert.deepEqual(filterDestinations(rows, 'India', 'Coastal', 'Rajasthan'), []);
});

test('planning links resolve only known journey IDs and preserve direct form access', () => {
  assert.equal(findRequestedJourney(rows, 'raj'), rows[0]);
  assert.equal(findRequestedJourney(rows, 'unknown'), null);
  assert.equal(findRequestedJourney(rows, null), null);
});

test('searches every token across destination, region and trip type', () => {
  assert.deepEqual(filterDestinations(rows, '', '', 'india coastal'), [rows[2]]);
  assert.deepEqual(filterDestinations(rows, '', '', ' EUROPE amalfi '), [rows[1]]);
  assert.deepEqual(filterDestinations(rows, '', 'Heritage', 'coastal'), []);
});

test('sorts alphabetically in either direction without reordering the catalog', () => {
  assert.deepEqual(sortDestinations(rows, 'name-asc'), [rows[1], rows[2], rows[0]]);
  assert.deepEqual(sortDestinations(rows, 'name-desc'), [rows[0], rows[2], rows[1]]);
  assert.deepEqual(sortDestinations(rows, 'featured'), rows);
});

test('facet counts include only matches under the other active filters', () => {
  assert.deepEqual([...countDestinationOptions(filterDestinations(rows, '', 'Coastal'), 'region')], [['Europe', 1], ['India', 1]]);
  assert.deepEqual([...countDestinationOptions(filterDestinations(rows, 'India', ''), 'type')], [['Heritage', 1], ['Coastal', 1]]);
  assert.equal(countDestinationOptions([], 'type').size, 0);
});

test('search includes season and highlight words with accent-insensitive matching',()=>{const item={name:'Côte d’Azur',region:'Europe',type:'Coastal',season:'May — Oct',blurb:'Private boats'};assert.deepEqual(filterDestinations([item],'','','cote may boats'),[item]);assert.deepEqual(filterDestinations([item],'','','oct desert'),[]);});

test('catalog links preserve known facets, sort and bounded search while ignoring invalid values',()=>{const p=new URLSearchParams('region=India&type=Coastal&sort=name-desc&q=goa&ref=demo');assert.deepEqual(parseCatalogParams(p,rows),{region:'India',type:'Coastal',search:'goa',order:'name-desc'});const next=updateCatalogParams(p,'type','');assert.equal(next.get('type'),null);assert.equal(next.get('ref'),'demo');assert.equal(p.get('type'),'Coastal');assert.deepEqual(parseCatalogParams(new URLSearchParams('region=x&sort=bad&type=bad'),rows),{region:'',type:'',search:'',order:'featured'});});

test('reports active filters and sort without showing blank search',()=>{assert.deepEqual(catalogFilterSummary({region:'India',type:'',search:'  goa ',order:'name-desc'}),['India','Search: goa','Name Z–A']);assert.deepEqual(catalogFilterSummary({region:'',type:'',search:' ',order:'featured'}),[]);});

test("travel month includes inclusive seasons spanning new year",()=>{assert.equal(isSeasonMonth("Oct — Mar","Jan"),true);assert.equal(isSeasonMonth("Nov — Mar","Mar"),true);assert.equal(isSeasonMonth("Oct — Mar","Jul"),false);assert.equal(isSeasonMonth("May — Oct","May"),true);assert.equal(isSeasonMonth("May — Oct","Jan"),false);assert.equal(isSeasonMonth("unknown","Jan"),false);const items=[{...rows[0],season:"Oct — Mar"},{...rows[1],season:"May — Oct"}];assert.deepEqual(filterDestinations(items,"","","","Jan"),[items[0]]);assert.equal(parseCatalogParams(new URLSearchParams("month=Jan"),items).month,"Jan");assert.equal(parseCatalogParams(new URLSearchParams("month=oops"),items).month,undefined);});

test("related journeys exclude current and prefer shared region",()=>{assert.deepEqual(relatedJourneys(rows,rows[0]),[rows[2],rows[1]]);assert.deepEqual(relatedJourneys(rows,rows[2],1),[rows[0]]);assert.deepEqual(relatedJourneys(rows,null),[]);assert.deepEqual(relatedJourneys([rows[0]],rows[0]),[]);});

test("catalog return links preserve validated view and discard unrelated query fields",()=>{
  const p = new URLSearchParams("region=India&type=Coastal&q=goa+beach&month=Jan&sort=name-desc&ref=other");
  const result = catalogReturnSearch(p, rows);
  assert.deepEqual(parseCatalogParams(new URLSearchParams(result), rows), parseCatalogParams(p, rows));
  assert.equal(new URLSearchParams(result).has("ref"),false);
  assert.equal(catalogReturnSearch(new URLSearchParams("region=invalid&sort=featured&month=bad"),rows),"");
});

test("travel month counts respect other facets and include wraparound seasons", () => {
  const catalog=[
    {...rows[0], season:"Oct — Mar"},
    {...rows[1], season:"May — Oct"},
    {...rows[2], season:"Jan — Feb"},
  ];
  const all=countTravelMonths(catalog);
  assert.equal(all.get("Jan"),2);
  assert.equal(all.get("Oct"),2);
  assert.equal(all.get("Apr"),0);
  const india=countTravelMonths(filterDestinations(catalog,"India","Coastal","goa"));
  assert.equal(india.get("Jan"),1);
  assert.equal(india.get("Feb"),1);
  assert.equal(india.get("Mar"),0);
  assert.equal( countTravelMonths([]).size,12);
});


test("related recommendations respect travel months and prefer overlapping seasons when otherwise tied", () => {
  const current={...rows[0],season:"Nov — Mar"};
  const catalog=[current,{...rows[1],season:"Jun — Sep"}, {...rows[2],season:"May — Oct"}, {id:"winter",name:"Winter escape",region:"Asia",type:"Culture",season:"Dec — Feb"}];
  assert.deepEqual(relatedJourneys(catalog,current,2,"Jan").map(row=>row.id),["winter","goa"]);
  assert.deepEqual(relatedJourneys(catalog,current).map(row=>row.id),["goa","winter"]);
  assert.deepEqual(relatedJourneys(catalog,current,2,"invalid").map(row=>row.id),["goa","winter"]);
  assert.deepEqual(catalog.map(row=>row.id),["raj","amalfi","goa","winter"]);
});


test("resetting catalog view drops every catalog facet and preserves unrelated URL values",()=>{
 const p = new URLSearchParams("region=India&type=Coastal&q=goa&sort=name-asc&month=Jan&ref=campaign&ref=homepage");
 const result=clearCatalogParams(p);
 assert.deepEqual([...result],[["ref","campaign"],["ref","homepage"]]);
 assert.equal(p.get("month"),"Jan");
 assert.equal(p.get("q"),"goa");
});


test("catalog filters skip search-field work for excluded rows and empty queries", () => {
  const filteredOut = { region: 'Europe', type: 'Coastal', get name() { throw new Error('unnecessary search work'); } };
  const matching = { region: 'India', type: 'Coastal', name: 'Goa' };
  assert.deepEqual(filterDestinations([filteredOut, matching], 'India', '', 'goa'), [matching]);
  assert.deepEqual(filterDestinations([filteredOut, matching], '', '', ''), [filteredOut, matching]);
  assert.equal(isSeasonMonth('  Nov – Feb  ', 'Jan'), true);
});

test('accepts straight or curly apostrophes and differently spaced season dashes', () => {
  const item = { id: 'azur', name: 'Côte d’Azur', region: 'Europe', type: 'Coastal', season: 'May — Oct', blurb: 'Boat rides' };
  const other = { id: 'goa', name: 'Goa', region: 'India', type: 'Coastal', season: 'Nov — Mar' };
  const catalog = [item, other];
  for (const query of ["Cote d'Azur", "côte d’azur", "Cote d Azur", "May-Oct", "may – oct"]) {
    assert.deepEqual(filterDestinations(catalog, '', '', query), [item], query);
  }
  assert.deepEqual(filterDestinations(catalog, 'India', '', "d'Azur"), []);
  assert.deepEqual(filterDestinations(catalog, '', '', 'May-Oct', 'Jan'), []);
  assert.deepEqual(filterDestinations(catalog, '', '', 'Nov—Mar'), [other]);
});
