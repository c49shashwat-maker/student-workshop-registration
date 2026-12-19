import { useState } from 'react';

function getTodayDateString() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export default function WorkshopForm({ onCreateWorkshop }) {
  const [workshopName, setWorkshopName] = useState('');
  const [trainerName, setTrainerName] = useState('');
  const [date, setDate] = useState('');
  const [availableSeats, setAvailableSeats] = useState('');
  const [allowPastDate, setAllowPastDate] = useState(false);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const todayStr = getTodayDateString();

  function validate() {
    const nextErrors = {};

    if (!workshopName.trim()) {
      nextErrors.workshopName = 'Workshop name is required.';
    }
    if (!trainerName.trim()) {
      nextErrors.trainerName = 'Trainer name is required.';
    }
    if (!date) {
      nextErrors.date = 'Workshop date is required.';
    } else if (!allowPastDate && date < todayStr) {
      nextErrors.date = 'Past dates are not allowed unless explicitly enabled.';
    }

    const parsedSeats = Number(availableSeats);
    if (availableSeats === '' || Number.isNaN(parsedSeats)) {
      nextErrors.availableSeats = 'Available seats is required.';
    } else if (!Number.isInteger(parsedSeats) || parsedSeats < 1) {
      nextErrors.availableSeats = 'Available seats must be a positive whole number.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      const succeeded = await onCreateWorkshop({
        workshopName: workshopName.trim(),
        trainerName: trainerName.trim(),
        date,
        availableSeats: Number(availableSeats),
        allowPastDate,
      });

      if (succeeded) {
        setWorkshopName('');
        setTrainerName('');
        setDate('');
        setAvailableSeats('');
        setAllowPastDate(false);
        setErrors({});
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section className="card">
      <div className="card__header">
        <h2>Coordinator: Create Workshop</h2>
        <p className="card__subtitle">Schedule a new skill workshop and set seat capacity.</p>
      </div>

      <form className="form" onSubmit={handleSubmit} noValidate>
        <div className="form__group">
          <label htmlFor="workshopName">Workshop Name</label>
          <input
            id="workshopName"
            type="text"
            placeholder="e.g., Full-Stack React & Node Bootcamp"
            value={workshopName}
            onChange={(e) => setWorkshopName(e.target.value)}
          />
          {errors.workshopName && <span className="form__error">{errors.workshopName}</span>}
        </div>

        <div className="form__group">
          <label htmlFor="trainerName">Trainer Name</label>
          <input
            id="trainerName"
            type="text"
            placeholder="e.g., Dr. Ananya Sharma"
            value={trainerName}
            onChange={(e) => setTrainerName(e.target.value)}
          />
          {errors.trainerName && <span className="form__error">{errors.trainerName}</span>}
        </div>

        <div className="form__row">
          <div className="form__group">
            <label htmlFor="workshopDate">Date</label>
            <input
              id="workshopDate"
              type="date"
              min={allowPastDate ? undefined : todayStr}
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
            {errors.date && <span className="form__error">{errors.date}</span>}
          </div>

          <div className="form__group">
            <label htmlFor="availableSeats">Available Seats</label>
            <input
              id="availableSeats"
              type="number"
              min="1"
              step="1"
              placeholder="e.g., 30"
              value={availableSeats}
              onChange={(e) => setAvailableSeats(e.target.value)}
            />
            {errors.availableSeats && (
              <span className="form__error">{errors.availableSeats}</span>
            )}
          </div>
        </div>

        <label className="checkbox-label">
          <input
            type="checkbox"
            checked={allowPastDate}
            onChange={(e) => setAllowPastDate(e.target.checked)}
          />
          <span>Allow past date (for archival/backdated entries)</span>
        </label>

        <button type="submit" className="btn btn--primary" disabled={isSubmitting}>
          {isSubmitting ? 'Creating Workshop...' : 'Create Workshop'}
        </button>
      </form>
    </section>
  );
}
