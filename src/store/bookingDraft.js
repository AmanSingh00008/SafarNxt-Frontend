export const BOOKING_LIMITS = Object.freeze({ name: 100, email: 254, date: 120, note: 1000 });
const TRIP_STYLES = new Set(['', 'Culture & heritage', 'Wild landscapes', 'Slow coastal living']);

// Local demo preview only. No request leaves the browser.
export function inspectBookingDraft(booking = {}) {
    if (!booking || typeof booking !== 'object') booking = {};
    const draft = {};
    for (const field of Object.keys(BOOKING_LIMITS)) {
        draft[field] = typeof booking[field] === 'string' ? booking[field].trim() : '';
        if (draft[field].length > BOOKING_LIMITS[field]) {
            return { field, error: `The ${field} field is too long.` };
        }
    }
    draft.style = typeof booking.style === 'string' ? booking.style : '';
    if (!draft.name) return { field: 'name', error: 'Please enter a name.' };
    // Align programmatic preview validation with the form's type=email
    // constraint: ASCII mailbox text and legal DNS label boundaries.
    const sampleEmail = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;
    if (!sampleEmail.test(draft.email)) return { field: 'email', error: 'Please enter a valid sample email.' };
    if (!TRIP_STYLES.has(draft.style)) return { field: 'style', error: 'Please choose an available trip style.' };
    return { draft };
}
