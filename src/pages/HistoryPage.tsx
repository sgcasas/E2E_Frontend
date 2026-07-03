import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getMyTripsAsDriver, getMyTripsAsPassenger } from '../api/endpoints';
import { getApiError } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { StatusBadge } from '../components/StatusBadge';
import type { Trip, TripStatus } from '../types';

type Filter = 'ALL' | TripStatus;

const FILTERS: { value: Filter; label: string }[] = [
  { value: 'ALL', label: 'Todos' },
  { value: 'PENDING', label: 'Pendientes' },
  { value: 'IN_PROGRESS', label: 'En curso' },
  { value: 'COMPLETED', label: 'Completados' },
];

export function HistoryPage() {
  const { user } = useAuth();
  const [trips, setTrips] = useState<Trip[]>([]);
  const [filter, setFilter] = useState<Filter>('ALL');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user) return;
    const fetchTrips =
      user.role === 'DRIVER' ? getMyTripsAsDriver : getMyTripsAsPassenger;
    fetchTrips()
      .then(setTrips)
      .catch((err) => setError(getApiError(err)))
      .finally(() => setLoading(false));
  }, [user]);

  const filtered = filter === 'ALL' ? trips : trips.filter((t) => t.status === filter);

  return (
    <div>
      <h1>Historial de viajes</h1>

      <div className="filter-bar">
        {FILTERS.map(({ value, label }) => (
          <button
            key={value}
            className={`btn btn-sm ${filter === value ? 'btn-primary' : 'btn-outline'}`}
            onClick={() => setFilter(value)}
          >
            {label}
          </button>
        ))}
      </div>

      {loading && <div className="loading">Cargando historial...</div>}
      {error && <p className="error">{error}</p>}
      {!loading && filtered.length === 0 && (
        <div className="empty-state">No hay viajes con este filtro.</div>
      )}

      {filtered.length > 0 && (
        <table className="history-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Origen</th>
              <th>Destino</th>
              <th>Fecha</th>
              <th>{user?.role === 'DRIVER' ? 'Pasajero' : 'Conductor'}</th>
              <th>Rating</th>
              <th>Estado</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((trip) => {
              const other = user?.role === 'DRIVER' ? trip.passenger : trip.driver;
              return (
                <tr key={trip.id}>
                  <td>
                    <Link to={`/trips/${trip.id}`}>#{trip.id}</Link>
                  </td>
                  <td>{trip.pickupAddress}</td>
                  <td>{trip.dropoffAddress}</td>
                  <td>{new Date(trip.requestedAt).toLocaleDateString()}</td>
                  <td>{other ? `${other.firstName} ${other.lastName}` : '—'}</td>
                  <td>{trip.passengerRating != null ? `⭐ ${trip.passengerRating}` : '—'}</td>
                  <td>
                    <StatusBadge status={trip.status} />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </div>
  );
}
