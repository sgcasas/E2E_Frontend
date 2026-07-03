import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { acceptTrip, getMyTripsAsDriver, getPendingTrips } from '../api/endpoints';
import { getApiError } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { StatusBadge } from '../components/StatusBadge';
import { StarRating } from '../components/StarRating';
import type { Trip } from '../types';

export function DriverDashboard() {
  const { user, refreshUser } = useAuth();
  const navigate = useNavigate();

  const [pending, setPending] = useState<Trip[]>([]);
  const [myTrips, setMyTrips] = useState<Trip[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [acceptingId, setAcceptingId] = useState<number | null>(null);

  const loadData = useCallback(async () => {
    try {
      const [pendingTrips, driverTrips] = await Promise.all([
        getPendingTrips(),
        getMyTripsAsDriver(),
      ]);
      setPending(pendingTrips);
      setMyTrips(driverTrips);
      setError('');
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
    // Refresca la lista de viajes pendientes periódicamente
    const interval = setInterval(loadData, 5000);
    return () => clearInterval(interval);
  }, [loadData]);

  const handleAccept = async (tripId: number) => {
    setError('');
    setAcceptingId(tripId);
    try {
      const trip = await acceptTrip(tripId);
      await refreshUser(); // el conductor pasa a no disponible
      navigate(`/trips/${trip.id}`);
    } catch (err) {
      setError(getApiError(err));
      setAcceptingId(null);
      loadData();
    }
  };

  const activeTrip = myTrips.find((t) => t.status === 'IN_PROGRESS');
  const completedTrips = myTrips.filter((t) => t.status === 'COMPLETED');

  if (loading) return <div className="loading">Cargando...</div>;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Hola, {user?.firstName} 👋</h1>
          <div className="driver-rating">
            Tu rating: <StarRating value={Math.round(user?.rating ?? 0)} />
            <strong>{user?.rating.toFixed(1)}</strong>
          </div>
        </div>
      </div>

      {error && <p className="error">{error}</p>}

      {activeTrip && (
        <section className="section">
          <h2>🚗 Viaje activo</h2>
          <div className="trip-card trip-card-active">
            <div className="trip-card-main">
              <div className="trip-route">
                <span className="trip-address">📍 {activeTrip.pickupAddress}</span>
                <span className="trip-arrow">→</span>
                <span className="trip-address">🏁 {activeTrip.dropoffAddress}</span>
              </div>
              <span className="trip-meta">
                Pasajero: {activeTrip.passenger.firstName} {activeTrip.passenger.lastName}
              </span>
            </div>
            <div className="trip-card-actions">
              <StatusBadge status={activeTrip.status} />
              <Link to={`/trips/${activeTrip.id}`} className="btn btn-primary btn-sm">
                Completar viaje
              </Link>
            </div>
          </div>
        </section>
      )}

      <section className="section">
        <h2>Viajes disponibles</h2>
        {pending.length === 0 && (
          <div className="empty-state">No hay viajes pendientes por ahora. 🔄 Actualizando...</div>
        )}
        <div className="trip-list">
          {pending.map((trip) => (
            <div key={trip.id} className="trip-card">
              <div className="trip-card-main">
                <div className="trip-route">
                  <span className="trip-address">📍 {trip.pickupAddress}</span>
                  <span className="trip-arrow">→</span>
                  <span className="trip-address">🏁 {trip.dropoffAddress}</span>
                </div>
                <span className="trip-meta">
                  Pasajero: {trip.passenger.firstName} {trip.passenger.lastName} ·{' '}
                  {new Date(trip.requestedAt).toLocaleString()}
                </span>
              </div>
              <button
                className="btn btn-primary btn-sm"
                onClick={() => handleAccept(trip.id)}
                disabled={acceptingId !== null || !!activeTrip}
                title={activeTrip ? 'Ya tienes un viaje activo' : undefined}
              >
                {acceptingId === trip.id ? 'Aceptando...' : 'Aceptar'}
              </button>
            </div>
          ))}
        </div>
      </section>

      <section className="section">
        <h2>Historial de viajes completados</h2>
        {completedTrips.length === 0 && (
          <div className="empty-state">Aún no has completado viajes.</div>
        )}
        <div className="trip-list">
          {completedTrips.map((trip) => (
            <Link to={`/trips/${trip.id}`} key={trip.id} className="trip-card">
              <div className="trip-card-main">
                <div className="trip-route">
                  <span className="trip-address">📍 {trip.pickupAddress}</span>
                  <span className="trip-arrow">→</span>
                  <span className="trip-address">🏁 {trip.dropoffAddress}</span>
                </div>
                <span className="trip-meta">
                  {trip.completedAt && new Date(trip.completedAt).toLocaleString()}
                  {trip.passengerRating != null && ` · ⭐ ${trip.passengerRating}`}
                </span>
              </div>
              <StatusBadge status={trip.status} />
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
