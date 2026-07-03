import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
import { completeTrip, getTrip, rateTrip } from '../api/endpoints';
import { getApiError } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { StatusBadge } from '../components/StatusBadge';
import { StarRating } from '../components/StarRating';
import type { Trip } from '../types';

const POLL_INTERVAL_MS = 4000;

export function TripDetailPage() {
  const { id } = useParams();
  const tripId = Number(id);
  const { user, refreshUser } = useAuth();

  const [trip, setTrip] = useState<Trip | null>(null);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Formulario de calificación
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');

  const loadTrip = useCallback(() => {
    getTrip(tripId)
      .then((t) => {
        setTrip(t);
        setError('');
      })
      .catch((err) => setError(getApiError(err)));
  }, [tripId]);

  useEffect(() => {
    loadTrip();
  }, [loadTrip]);

  // Polling: simula tracking en tiempo real mientras el viaje no termine
  useEffect(() => {
    if (!trip || trip.status === 'COMPLETED') return;
    const interval = setInterval(loadTrip, POLL_INTERVAL_MS);
    return () => clearInterval(interval);
  }, [trip, loadTrip]);

  const handleComplete = async () => {
    setActionError('');
    setSubmitting(true);
    try {
      const updated = await completeTrip(tripId);
      setTrip(updated);
      await refreshUser(); // el conductor vuelve a estar disponible
    } catch (err) {
      setActionError(getApiError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleRate = async (e: FormEvent) => {
    e.preventDefault();
    if (rating < 1) {
      setActionError('Selecciona una calificación de 1 a 5 estrellas');
      return;
    }
    setActionError('');
    setSubmitting(true);
    try {
      const updated = await rateTrip(tripId, { rating, comment: comment || undefined });
      setTrip(updated);
    } catch (err) {
      setActionError(getApiError(err));
    } finally {
      setSubmitting(false);
    }
  };

  if (error) {
    return (
      <div>
        <p className="error">{error}</p>
        <Link to={user?.role === 'DRIVER' ? '/driver' : '/passenger'}>← Volver al dashboard</Link>
      </div>
    );
  }
  if (!trip) return <div className="loading">Cargando viaje...</div>;

  const isPassenger = user?.role === 'PASSENGER';
  const isDriver = user?.role === 'DRIVER';
  const canRate = isPassenger && trip.status === 'COMPLETED' && trip.passengerRating == null;
  const canComplete =
    isDriver && trip.status === 'IN_PROGRESS' && trip.driver?.id === user?.id;

  return (
    <div>
      <Link to={isDriver ? '/driver' : '/passenger'} className="back-link">
        ← Volver al dashboard
      </Link>

      <div className="page-header">
        <h1>Viaje #{trip.id}</h1>
        <StatusBadge status={trip.status} />
      </div>

      <div className="detail-card">
        <div className="detail-row">
          <span className="detail-label">📍 Origen</span>
          <span>{trip.pickupAddress}</span>
        </div>
        <div className="detail-row">
          <span className="detail-label">🏁 Destino</span>
          <span>{trip.dropoffAddress}</span>
        </div>
        <div className="detail-row">
          <span className="detail-label">🕐 Solicitado</span>
          <span>{new Date(trip.requestedAt).toLocaleString()}</span>
        </div>
        {trip.acceptedAt && (
          <div className="detail-row">
            <span className="detail-label">✅ Aceptado</span>
            <span>{new Date(trip.acceptedAt).toLocaleString()}</span>
          </div>
        )}
        {trip.completedAt && (
          <div className="detail-row">
            <span className="detail-label">🏆 Completado</span>
            <span>{new Date(trip.completedAt).toLocaleString()}</span>
          </div>
        )}

        {isPassenger && (
          <div className="detail-row">
            <span className="detail-label">🚘 Conductor</span>
            {trip.driver ? (
              <span>
                {trip.driver.firstName} {trip.driver.lastName}
                <span className="trip-meta"> · ⭐ {trip.driver.rating.toFixed(1)}</span>
              </span>
            ) : (
              <span className="searching">
                Buscando conductor<span className="dots">...</span>
              </span>
            )}
          </div>
        )}

        {isDriver && (
          <div className="detail-row">
            <span className="detail-label">🧍 Pasajero</span>
            <span>
              {trip.passenger.firstName} {trip.passenger.lastName}
              <span className="trip-meta"> · {trip.passenger.email}</span>
            </span>
          </div>
        )}

        {trip.passengerRating != null && (
          <div className="detail-row">
            <span className="detail-label">⭐ Calificación</span>
            <span>
              <StarRating value={trip.passengerRating} />
              {trip.ratingComment && <em className="trip-meta"> "{trip.ratingComment}"</em>}
            </span>
          </div>
        )}
      </div>

      {trip.status !== 'COMPLETED' && (
        <p className="trip-meta polling-note">
          🔄 Actualizando automáticamente cada {POLL_INTERVAL_MS / 1000} segundos...
        </p>
      )}

      {canComplete && (
        <div className="action-box">
          <h2>Viaje en curso</h2>
          <p>Cuando llegues al destino, marca el viaje como completado.</p>
          {actionError && <p className="error">{actionError}</p>}
          <button className="btn btn-primary" onClick={handleComplete} disabled={submitting}>
            {submitting ? 'Completando...' : 'Completar viaje'}
          </button>
        </div>
      )}

      {isDriver && trip.status === 'COMPLETED' && (
        <div className="action-box success-box">
          <h2>✅ Viaje completado</h2>
          <p>
            Llevaste a {trip.passenger.firstName} de {trip.pickupAddress} a {trip.dropoffAddress}.
            {trip.passengerRating != null
              ? ` El pasajero te calificó con ${trip.passengerRating} estrellas.`
              : ' El pasajero aún no te ha calificado.'}
          </p>
        </div>
      )}

      {canRate && (
        <div className="action-box">
          <h2>Califica tu viaje</h2>
          <form onSubmit={handleRate} className="form">
            <StarRating value={rating} onChange={setRating} />
            <label className="form-group">
              Comentario (opcional)
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="¿Cómo estuvo el viaje?"
                rows={3}
              />
            </label>
            {actionError && <p className="error">{actionError}</p>}
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Enviando...' : 'Enviar calificación'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
