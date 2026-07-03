import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getMyTripsAsPassenger } from '../api/endpoints';
import { getApiError } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { StatusBadge } from '../components/StatusBadge';
import type { Trip } from '../types';

export function PassengerDashboard() {
  const { user } = useAuth();
  const [trips, setTrips] = useState<Trip[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    getMyTripsAsPassenger()
      .then(setTrips)
      .catch((err) => setError(getApiError(err)))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Hola, {user?.firstName} 👋</h1>
          <p className="subtitle">¿A dónde quieres ir hoy?</p>
        </div>
        <Link to="/passenger/request" className="btn btn-primary">
          + Pedir viaje
        </Link>
      </div>

      <h2>Mis viajes</h2>
      {loading && <div className="loading">Cargando viajes...</div>}
      {error && <p className="error">{error}</p>}
      {!loading && trips.length === 0 && (
        <div className="empty-state">Aún no tienes viajes. ¡Pide el primero!</div>
      )}

      <div className="trip-list">
        {trips.map((trip) => (
          <Link to={`/trips/${trip.id}`} key={trip.id} className="trip-card">
            <div className="trip-card-main">
              <div className="trip-route">
                <span className="trip-address">📍 {trip.pickupAddress}</span>
                <span className="trip-arrow">→</span>
                <span className="trip-address">🏁 {trip.dropoffAddress}</span>
              </div>
              <span className="trip-meta">
                {new Date(trip.requestedAt).toLocaleString()}
                {trip.driver && ` · Conductor: ${trip.driver.firstName} ${trip.driver.lastName}`}
              </span>
            </div>
            <StatusBadge status={trip.status} />
          </Link>
        ))}
      </div>
    </div>
  );
}
