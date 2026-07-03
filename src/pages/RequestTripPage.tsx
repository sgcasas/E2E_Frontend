import { useEffect, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { createTrip, getAvailableDrivers } from '../api/endpoints';
import { getApiError } from '../api/client';
import { StarRating } from '../components/StarRating';
import type { User } from '../types';

export function RequestTripPage() {
  const navigate = useNavigate();
  const [drivers, setDrivers] = useState<User[]>([]);
  const [loadingDrivers, setLoadingDrivers] = useState(true);
  const [pickupAddress, setPickupAddress] = useState('');
  const [dropoffAddress, setDropoffAddress] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Mostrar conductores disponibles antes de confirmar el viaje
  useEffect(() => {
    getAvailableDrivers()
      .then(setDrivers)
      .catch((err) => setError(getApiError(err)))
      .finally(() => setLoadingDrivers(false));
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const trip = await createTrip({ pickupAddress, dropoffAddress });
      navigate(`/trips/${trip.id}`);
    } catch (err) {
      setError(getApiError(err));
      setSubmitting(false);
    }
  };

  return (
    <div>
      <h1>Solicitar viaje</h1>

      <section className="section">
        <h2>Conductores disponibles</h2>
        {loadingDrivers && <div className="loading">Buscando conductores...</div>}
        {!loadingDrivers && drivers.length === 0 && (
          <div className="empty-state">No hay conductores disponibles en este momento.</div>
        )}
        <div className="driver-list">
          {drivers.map((driver) => (
            <div key={driver.id} className="driver-card">
              <span className="driver-avatar">🚘</span>
              <div>
                <strong>
                  {driver.firstName} {driver.lastName}
                </strong>
                <div className="driver-rating">
                  <StarRating value={Math.round(driver.rating)} />
                  <span className="trip-meta">{driver.rating.toFixed(1)}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="section">
        <h2>¿A dónde vamos?</h2>
        <form onSubmit={handleSubmit} className="form form-card">
          <label className="form-group">
            Origen
            <input
              value={pickupAddress}
              onChange={(e) => setPickupAddress(e.target.value)}
              required
              placeholder="Av. Javier Prado 100"
            />
          </label>
          <label className="form-group">
            Destino
            <input
              value={dropoffAddress}
              onChange={(e) => setDropoffAddress(e.target.value)}
              required
              placeholder="Miraflores, Lima"
            />
          </label>
          {error && <p className="error">{error}</p>}
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? 'Solicitando...' : 'Confirmar viaje'}
          </button>
        </form>
      </section>
    </div>
  );
}
