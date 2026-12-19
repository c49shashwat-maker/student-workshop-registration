import { useEffect, useState } from 'react';
import { fetchWorkshopRegistrations, getErrorMessage } from '../api.js';

function formatTimestamp(ts) {
  const date = new Date(ts);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function RegistrationsModal({ workshop, onClose }) {
  const [registrations, setRegistrations] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!workshop) return;

    let isCancelled = false;
    setRegistrations(workshop.registrations || []);
    setError('');
    setIsLoading(true);

    fetchWorkshopRegistrations(workshop._id)
      .then((data) => {
        if (!isCancelled) {
          setRegistrations(data.registrations || []);
        }
      })
      .catch((err) => {
        if (!isCancelled) {
          setError(getErrorMessage(err, 'Failed to load registered students.'));
        }
      })
      .finally(() => {
        if (!isCancelled) {
          setIsLoading(false);
        }
      });

    return () => {
      isCancelled = true;
    };
  }, [workshop]);

  if (!workshop) return null;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="registrations-modal-title"
    >
      <div className="modal modal--lg">
        <div className="modal__header">
          <div>
            <h3 id="registrations-modal-title">{workshop.workshopName}</h3>
            <p className="modal__subtitle">
              Registered Students ({registrations.length}) • {workshop.availableSeats} /{' '}
              {workshop.totalSeats} seats remaining
            </p>
          </div>
          <button
            type="button"
            className="modal__close"
            onClick={onClose}
            aria-label="Close modal"
          >
            ×
          </button>
        </div>

        <div className="modal__body">
          {error && <p className="form__error">{error}</p>}
          {isLoading && registrations.length === 0 ? (
            <p className="empty-state">Loading registered students...</p>
          ) : registrations.length === 0 ? (
            <p className="empty-state">No students have registered for this workshop yet.</p>
          ) : (
            <div className="table-wrapper">
              <table className="table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Student Name</th>
                    <th>Roll Number</th>
                    <th>Registered At</th>
                  </tr>
                </thead>
                <tbody>
                  {registrations.map((reg, index) => (
                    <tr key={reg._id}>
                      <td>{index + 1}</td>
                      <td>{reg.studentName}</td>
                      <td>
                        <code>{reg.rollNumber}</code>
                      </td>
                      <td>{formatTimestamp(reg.registeredAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="modal__footer">
          <button type="button" className="btn btn--secondary" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
