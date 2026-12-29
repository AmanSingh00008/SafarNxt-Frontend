import assert from 'node:assert/strict';
import { test } from 'node:test';
import { inspectBookingDraft, BOOKING_LIMITS, hasBookingDraft, protectBookingDraft, hasBookingInput } from '../src/store/bookingDraft.js';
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

test('identifies the specific invalid field for accessible focus and accepts null input safely',()=>{
  for (const [field,value] of [['name',' '],['email','invalid'],['style','unknown'],['date','x'.repeat(121)],['note','x'.repeat(1001)]]) {
    const issue=inspectBookingDraft({...base,[field]:value});
    assert.equal(issue.field,field);
    assert.equal(typeof issue.error,'string');
  }
  assert.equal(inspectBookingDraft(null).field,'name');
  assert.equal(inspectBookingDraft({...base,name:'x'.repeat(101)}).field,'name');
});

test('sample email validation agrees with form address syntax for malformed labels',()=>{
  for (const email of ['sample@bad..example','sample@-demo.example','sample@demo-.example','sample@demo$example','sample@demo.'+'x'.repeat(64),'foo\\bar@example.com']) {
    assert.equal(inspectBookingDraft({...base,email}).field,'email',email);
  }
  for (const email of ['sample+demo@example.com','sample@localhost','a.b@a-b.example','sample@'+ 'x'.repeat(63)+'.com']) {
    assert.equal(inspectBookingDraft({...base,email}).draft.email,email);
  }
});

test('only recognized, nonempty sample fields warrant an unsaved draft warning', () => {
  for (const entry of [null, undefined, {}, {name:'  ', email: '', note:'\n'}, {other:'unknown'}, {name:42}]) {
    assert.equal(hasBookingDraft(entry), false);
  }
  for (const field of [...Object.keys(BOOKING_LIMITS), 'style']) {
    assert.equal(hasBookingDraft({[field]:' sample '}), true);
  }
});
test('beforeunload protection prevents accidental loss and cleanly removes the same handler', () => {
  let handler;
  const target = {
    addEventListener(type, callback) { assert.equal(type,'beforeunload'); handler = callback; },
    removeEventListener(type, callback) { assert.equal(type,'beforeunload'); assert.equal(callback,handler); handler = undefined; }
  };
  const cleanup = protectBookingDraft(target);
  const event = { prevented: false, preventDefault() { this.prevented = true; } };
  handler(event);
  assert.equal(event.prevented,true);
  assert.equal(event.returnValue,'');
  cleanup();
  assert.equal(handler,undefined);
});

test('draft reset is available for invalid and whitespace-only input, but not empty or unrelated fields', () => {
    for (const value of [null, {}, {note:''}, {other:'demo'}, {email:123}]) assert.equal(hasBookingInput(value),false);
    for (const field of [...Object.keys(BOOKING_LIMITS), 'style']) {
        assert.equal(hasBookingInput({[field]:' '}),true);
        assert.equal(hasBookingInput({[field]:'invalid sample'}),true);
    }
    assert.equal(hasBookingInput({name:' '}),true);
    assert.equal(hasBookingDraft({name:' '}),false);
});
