function formatWorkshopDate(dateStr) {
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return 'Invalid date';
  return date.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });
}

export default function WorkshopList({
  workshops,
  isLoading,
  selectedWorkshopId,
  onSelectWorkshop,
  onViewRegistrations,
  onRequestDelete,
}) {
  if (isLoading) {
    return (
      <section className="card">
        <p className="empty-state">Loading workshops...</p>
      </section>
    );
  }

  return (
    <section className="workshops-section">
      <div className="section-header">
        <h2>Available Workshops ({workshops.length})</h2>
      </div>

      {workshops.length === 0 ? (
        <div className="card empty-state">
          <p>No workshops have been created yet. Use the Coordinator form to add one.</p>
        </div>
      ) : (
        <div className="workshop-grid">
          {workshops.map((workshop) => {
            const soldOut = workshop.availableSeats <= 0;
            const isSelected = workshop._id === selectedWorkshopId;
            const registeredCount =
              workshop.registeredCount ?? workshop.registrations?.length ?? 0;

            return (
              <article
                key={workshop._id}
                className={`card workshop-card ${isSelected ? 'workshop-card--selected' : ''}`}
              >
                <div className="workshop-card__top">
                  <div>
                    <h3 className="workshop-card__title">{workshop.workshopName}</h3>
                    <p className="workshop-card__trainer">Trainer: {workshop.trainerName}</p>
                  </div>
                  {soldOut ? (
                    <span className="badge badge--sold-out">Sold Out</span>
                  ) : (
                    <span className="badge badge--open">Open</span>
                  )}
                </div>

                <dl className="workshop-card__meta">
                  <div>
                    <dt>Date</dt>
                    <dd>{formatWorkshopDate(workshop.date)}</dd>
                  </div>
                  <div>
                    <dt>Seats Left</dt>
                    <dd>
                      <strong>{workshop.availableSeats}</strong> / {workshop.totalSeats}
                    </dd>
                  </div>
                  <div>
                    <dt>Registered</dt>
                    <dd>{registeredCount}</dd>
                  </div>
                </dl>

                <div className="workshop-card__actions">
                  <button
                    type="button"
                    className="btn btn--primary btn--sm"
                    disabled={soldOut}
                    onClick={() => onSelectWorkshop(workshop._id)}
                  >
                    {soldOut ? 'Sold Out' : isSelected ? 'Selected' : 'Register'}
                  </button>
                  <button
                    type="button"
                    className="btn btn--secondary btn--sm"
                    onClick={() => onViewRegistrations(workshop)}
                  >
                    Students ({registeredCount})
                  </button>
                  <button
                    type="button"
                    className="btn btn--danger-outline btn--sm"
                    onClick={() => onRequestDelete(workshop)}
                  >
                    Delete
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
