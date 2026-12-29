import { useEffect, useRef, useState } from 'react';
import { useTravelStore } from '../../store/useTravelStore';
import { inspectBookingDraft, BOOKING_LIMITS, hasBookingInput } from '../../store/bookingDraft.js';

export function BookingForm({ journey }) {
    const { booking, updateBooking, clearBooking } = useTravelStore();
    const [reviewed, setReviewed] = useState(null);
    const [issue, setIssue] = useState(null);
    const [cleared, setCleared] = useState(false);
    const previewHeading = useRef(null);
    const fields = useRef({});
    function fieldProps(name) {
        return {
            ref: element => { fields.current[name] = element; },
            'aria-invalid': issue?.field === name || undefined,
            'aria-describedby': issue?.field === name ? 'booking-field-error' : undefined,
        };
    }
    function changeField(name, value) {
        updateBooking({ [name]: value });
        if (cleared) setCleared(false);
        if (issue?.field === name) setIssue(null);
    }
    useEffect(() => {
        if (issue) fields.current[issue.field]?.focus();
    }, [issue]);
    const shouldMoveFocus = useRef(false);

    useEffect(() => {
        if (!shouldMoveFocus.current) return;
        shouldMoveFocus.current = false;
        (reviewed ? previewHeading.current : fields.current.name)?.focus();
    }, [reviewed]);

    const inputClass =
        'form-input-hover w-full border-b border-black/20 bg-transparent py-4 text-sm ' +
        'outline-none placeholder:text-black/40 focus:border-gold transition-all duration-300';

    function clearDraft() {
        clearBooking();
        setIssue(null);
        setCleared(true);
        if (reviewed) {
            shouldMoveFocus.current = true;
            setReviewed(null);
        } else fields.current.name?.focus();
    }

    function submit(e) {
        e.preventDefault();
        setCleared(false);
        const result = inspectBookingDraft(booking);
        if (result.error) { setIssue(result); return; }
        setIssue(null);
        shouldMoveFocus.current = true;
        setReviewed(result.draft);
    }

    if (reviewed)
        return (
            <div className="py-12 text-center">
                <p className="eyebrow">Demo preview</p>
                <h3 ref={previewHeading} tabIndex={-1} className="serif mt-4 text-4xl">Your draft is ready.</h3>
                {journey && <p className="mt-4">Selected journey: {journey}</p>}
                <p className="mx-auto mt-4 max-w-sm text-sm text-black/55">
                    Nothing was sent. This demo keeps the draft in this tab.
                </p>
                <dl className="mx-auto mt-6 max-w-sm space-y-3 text-left text-sm break-words">
                    <div><dt className="font-semibold">Name</dt><dd>{reviewed.name}</dd></div>
                    <div><dt className="font-semibold">Email</dt><dd>{reviewed.email}</dd></div>
                    {reviewed.style && <div><dt className="font-semibold">Trip style</dt><dd>{reviewed.style}</dd></div>}
                    {reviewed.date && <div><dt className="font-semibold">Departure</dt><dd>{reviewed.date}</dd></div>}
                    {reviewed.note && <div><dt className="font-semibold">Notes</dt><dd className="whitespace-pre-wrap">{reviewed.note}</dd></div>}
                </dl>
                <div className="flex flex-wrap justify-center gap-3">
                    <button className="gold-button mt-6" type="button" onClick={() => {shouldMoveFocus.current = true;setReviewed(null);}}>Edit draft</button>
                    <button className="gold-button mt-6" type="button" onClick={clearDraft}>Clear draft</button>
                </div>
            </div>
        );

    return (
        <form onSubmit={submit} autoComplete="off" className="grid gap-x-12 md:grid-cols-2">
            {journey && <p className="md:col-span-2 mb-3">Selected journey: {journey}</p>}
            <p className="md:col-span-2 text-sm text-black/60">Demo form: use sample details. This form does not send an inquiry.</p>
            {cleared && <p role="status" className="md:col-span-2 text-sm">Draft cleared. Nothing was sent.</p>}
            {issue && <p id="booking-field-error" role="alert" className="md:col-span-2 text-sm text-red-800">{issue.error}</p>}
            <input
                {...fieldProps('name')}
                maxLength={BOOKING_LIMITS.name}
                required
                className={inputClass}
                aria-label="Name"
                placeholder="Your name"
                value={booking.name || ''}
                onChange={(e) => changeField('name', e.target.value)}
            />
            <input
                required
                type="email"
                maxLength={BOOKING_LIMITS.email}
                className={inputClass}
                {...fieldProps('email')}
                aria-label="Email address"
                placeholder="Email address"
                value={booking.email || ''}
                onChange={(e) => changeField('email', e.target.value)}
            />
            <select
                {...fieldProps('style')}
                aria-label="Trip style"
                className={inputClass}
                value={booking.style || ''}
                onChange={(e) => changeField('style', e.target.value)}
            >
                <option value="">Trip style</option>
                <option>Culture &amp; heritage</option>
                <option>Wild landscapes</option>
                <option>Slow coastal living</option>
            </select>
            <input
                className={inputClass}
                maxLength={BOOKING_LIMITS.date}
                {...fieldProps('date')}
                aria-label="Departure timing"
                placeholder="When would you like to leave?"
                value={booking.date || ''}
                onChange={(e) => changeField('date', e.target.value)}
            />
            <textarea
                className={`${inputClass} md:col-span-2`}
                rows="3"
                maxLength={BOOKING_LIMITS.note}
                {...fieldProps('note')}
                aria-label="Trip notes"
                placeholder="Tell us what you are dreaming of"
                value={booking.note || ''}
                onChange={(e) => changeField('note', e.target.value)}
            />
            <div className="md:col-span-2 mt-7 flex flex-wrap items-center gap-4">
                <button className="gold-button w-fit" type="submit">
                    Preview draft
                </button>
                <button className="underline underline-offset-4 disabled:opacity-40" type="button"
                    disabled={!hasBookingInput(booking)} onClick={clearDraft}>Clear draft</button>
            </div>
        </form>
    );
}
