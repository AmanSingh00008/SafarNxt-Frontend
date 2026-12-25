export const BOOKING_LIMITS = Object.freeze({ name: 100, email: 254, date: 120, note: 1000 });
const TRIP_STYLES = new Set(['', 'Culture & heritage', 'Wild landscapes', 'Slow coastal living']);

// Local demo preview only. No request leaves the browser.
export function inspectBookingDraft(booking = {}) {
    const draft = {};
    for (const field of Object.keys(BOOKING_LIMITS)) {
        draft[field] = typeof booking[field] === 'string' ? booking[field].trim() : '';
        if (draft[field].length > BOOKING_LIMITS[field]) {
            return { error: `The ${field} field is too long.` };
        }
    }
    draft.style = typeof booking.style === 'string' ? booking.style : '';
    if (!draft.name) return { error: 'Please enter a name.' };
    if (!/^[^\s@]+@[^\s@]+$/.test(draft.email)) return { error: 'Please enter a valid sample email.' };
    if (!TRIP_STYLES.has(draft.style)) return { error: 'Please choose an available trip style.' };
    return { draft };
}
