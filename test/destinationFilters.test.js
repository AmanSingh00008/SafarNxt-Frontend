import assert from 'node:assert/strict';
import { test } from 'node:test';
import { destinationOptions, filterDestinations, findRequestedJourney, sortDestinations, countDestinationOptions } from '../src/store/destinationFilters.js';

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
