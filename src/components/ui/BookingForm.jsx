import { useState } from 'react';
import { useTravelStore } from '../../store/useTravelStore';

export function BookingForm({ journey }) {
    const { booking, updateBooking } = useTravelStore();
    const [reviewed, setReviewed] = useState(false);

    const inputClass =
        'form-input-hover w-full border-b border-black/20 bg-transparent py-4 text-sm ' +
        'outline-none placeholder:text-black/40 focus:border-gold transition-all duration-300';

    function submit(e) {
        e.preventDefault();
        setReviewed(true);
    }

    if (reviewed)
        return (
            <div className="py-12 text-center">
                <p className="eyebrow">Demo preview</p>
                <h3 className="serif mt-4 text-4xl">Your draft is ready.</h3>
                {journey && <p className="mt-4">Selected journey: {journey}</p>}
                <p className="mx-auto mt-4 max-w-sm text-sm text-black/55">
                    Nothing was sent. This demo keeps the draft in this tab.
                </p>
                <button className="gold-button mt-6" type="button" onClick={() => setReviewed(false)}>
                    Edit draft
                </button>
            </div>
        );

    return (
        <form onSubmit={submit} className="grid gap-x-12 md:grid-cols-2">
            {journey && <p className="md:col-span-2 mb-3">Selected journey: {journey}</p>}
            <p className="md:col-span-2 text-sm text-black/60">Demo form: use sample details. This form does not send an inquiry.</p>
            <input
                required
                className={inputClass}
                aria-label="Name"
                placeholder="Your name"
                value={booking.name || ''}
                onChange={(e) => updateBooking({ name: e.target.value })}
            />
            <input
                required
                type="email"
                className={inputClass}
                aria-label="Email address"
                placeholder="Email address"
                value={booking.email || ''}
                onChange={(e) => updateBooking({ email: e.target.value })}
            />
            <select
                aria-label="Trip style"
                className={inputClass}
                value={booking.style || ''}
                onChange={(e) => updateBooking({ style: e.target.value })}
            >
                <option value="">Trip style</option>
                <option>Culture &amp; heritage</option>
                <option>Wild landscapes</option>
                <option>Slow coastal living</option>
            </select>
            <input
                className={inputClass}
                aria-label="Departure timing"
                placeholder="When would you like to leave?"
                value={booking.date || ''}
                onChange={(e) => updateBooking({ date: e.target.value })}
            />
            <textarea
                className={`${inputClass} md:col-span-2`}
                rows="3"
                aria-label="Trip notes"
                placeholder="Tell us what you are dreaming of"
                value={booking.note || ''}
                onChange={(e) => updateBooking({ note: e.target.value })}
            />
            <button className="gold-button mt-7 w-fit" type="submit">
                Preview draft
            </button>
        </form>
    );
}
