import assert from 'node:assert/strict';
import { test } from 'node:test';
import { inspectBookingDraft, BOOKING_LIMITS } from '../src/store/bookingDraft.js';
const base = { name: ' Sample Person ', email: ' demo@example.com ', style: 'Culture & heritage', date: ' June ', note: ' Test only ' };
test('normalizes the local sample draft without mutating inputs', () => {
  assert.deepEqual(inspectBookingDraft(base), { draft: { name:'Sample Person', email:'demo@example.com', style:'Culture & heritage', date:'June', note:'Test only' } });
  assert.equal(base.name, ' Sample Person ');
});
test('rejects whitespace-only names, invalid email and unknown styles', () => {
  for (const patch of [{name:'  '},{email:'x@'},{email:'one two@example.com'},{style:'Unknown'}]) assert.ok(inspectBookingDraft({...base,...patch}).error);
});
test('enforces every local draft length limit and permits omitted optional fields',()=>{
  for(const field of Object.keys(BOOKING_LIMITS)) assert.ok(inspectBookingDraft({...base,[field]:'x'.repeat(BOOKING_LIMITS[field]+1)}).error);
  assert.deepEqual(inspectBookingDraft({name:'Demo',email:'demo@example.com'}).draft,{name:'Demo',email:'demo@example.com',style:'',date:'',note:''});
});
