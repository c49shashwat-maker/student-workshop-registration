import { useEffect, useState } from 'react';

export default function RegistrationForm({
  workshops,
  selectedWorkshopId,
  onSelectWorkshop,
  onRegisterStudent,
}) {
  const [studentName, setStudentName] = useState('');
  const [rollNumber, setRollNumber] = useState('');
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const selectedWorkshop = workshops.find((w) => w._id === selectedWorkshopId) || null;
  const isSoldOut = selectedWorkshop ? selectedWorkshop.availableSeats <= 0 : false;

  useEffect(() => {
    if (!selectedWorkshopId && workshops.length > 0) {
      const firstAvailable = workshops.find((w) => w.availableSeats > 0) || workshops[0];
      onSelectWorkshop(firstAvailable._id);
    }
  }, [workshops, selectedWorkshopId, onSelectWorkshop]);

  function validate() {
    const nextErrors = {};

    if (!selectedWorkshopId) {
      nextErrors.workshopId = 'Please select a workshop.';
    } else if (isSoldOut) {
      nextErrors.workshopId = 'This workshop is sold out. Registration is closed.';
    }

    if (!studentName.trim()) {
      nextErrors.studentName = 'Student name is required.';
    }
    if (!rollNumber.trim()) {
      nextErrors.rollNumber = 'Roll number is required.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      const succeeded = await onRegisterStudent(selectedWorkshopId, {
        studentName: studentName.trim(),
        rollNumber: rollNumber.trim().toUpperCase(),
      });

      if (succeeded) {
        setStudentName('');
        setRollNumber('');
        setErrors({});
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section className="card">
      <div className="card__header">
        <h2>Student: Register for Workshop</h2>
        <p className="card__subtitle">Reserve a seat using your name and roll number.</p>
      </div>

      <form className="form" onSubmit={handleSubmit} noValidate>
        <div className="form__group">
          <label htmlFor="selectWorkshop">Select Workshop</label>
          <select
            id="selectWorkshop"
            value={selectedWorkshopId}
            onChange={(e) => {
              onSelectWorkshop(e.target.value);
              setErrors((prev) => ({ ...prev, workshopId: undefined }));
            }}
            disabled={workshops.length === 0}
          >
            {workshops.length === 0 ? (
              <option value="">No workshops available</option>
            ) : (
              workshops.map((w) => (
                <option key={w._id} value={w._id}>
                  {w.workshopName} —{' '}
                  {w.availableSeats <= 0
                    ? 'Sold Out'
                    : `${w.availableSeats} seat${w.availableSeats === 1 ? '' : 's'} left`}
                </option>
              ))
            )}
          </select>
          {errors.workshopId && <span className="form__error">{errors.workshopId}</span>}
          {isSoldOut && (
            <span className="form__warning">
              This workshop has 0 seats remaining and cannot accept new registrations.
            </span>
          )}
        </div>

        <div className="form__group">
          <label htmlFor="studentName">Student Name</label>
          <input
            id="studentName"
            type="text"
            placeholder="e.g., Rohan Verma"
            value={studentName}
            onChange={(e) => setStudentName(e.target.value)}
            disabled={isSoldOut || workshops.length === 0}
          />
          {errors.studentName && <span className="form__error">{errors.studentName}</span>}
        </div>

        <div className="form__group">
          <label htmlFor="rollNumber">Roll Number</label>
          <input
            id="rollNumber"
            type="text"
            placeholder="e.g., CS2026-042"
            value={rollNumber}
            onChange={(e) => setRollNumber(e.target.value)}
            disabled={isSoldOut || workshops.length === 0}
          />
          {errors.rollNumber && <span className="form__error">{errors.rollNumber}</span>}
        </div>

        <button
          type="submit"
          className="btn btn--primary"
          disabled={isSubmitting || isSoldOut || workshops.length === 0}
        >
          {isSubmitting
            ? 'Registering...'
            : isSoldOut
            ? 'Workshop Sold Out'
            : 'Register Student'}
        </button>
      </form>
    </section>
  );
}
