import { api } from './client';
import type {
  AuthResponse,
  CreateTripRequest,
  LoginRequest,
  RateTripRequest,
  RegisterRequest,
  Trip,
  User,
} from '../types';

// Auth
export const register = (body: RegisterRequest) =>
  api.post<AuthResponse>('/auth/register', body).then((r) => r.data);

export const login = (body: LoginRequest) =>
  api.post<AuthResponse>('/auth/login', body).then((r) => r.data);

// Users
export const getMe = () => api.get<User>('/users/me').then((r) => r.data);

export const getAvailableDrivers = () =>
  api.get<User[]>('/drivers/available').then((r) => r.data);

// Trips
export const createTrip = (body: CreateTripRequest) =>
  api.post<Trip>('/trips', body).then((r) => r.data);

export const getMyTripsAsPassenger = () =>
  api.get<Trip[]>('/trips').then((r) => r.data);

export const getPendingTrips = () =>
  api.get<Trip[]>('/trips/pending').then((r) => r.data);

export const getMyTripsAsDriver = () =>
  api.get<Trip[]>('/trips/my').then((r) => r.data);

export const getTrip = (id: number) =>
  api.get<Trip>(`/trips/${id}`).then((r) => r.data);

export const acceptTrip = (id: number) =>
  api.patch<Trip>(`/trips/${id}/accept`).then((r) => r.data);

export const completeTrip = (id: number) =>
  api.patch<Trip>(`/trips/${id}/complete`).then((r) => r.data);

export const rateTrip = (id: number, body: RateTripRequest) =>
  api.post<Trip>(`/trips/${id}/rate`, body).then((r) => r.data);
