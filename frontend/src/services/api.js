import axios from 'axios';

const API_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000/api';

const api = axios.create({
  baseURL: API_URL,
  timeout: 10000,
});

export const login = (email, password) => api.post('/auth/login', { email, password });
export const signup = (name, email, password, role) => api.post('/auth/signup', { name, email, password, role });
export const fetchBookings = (token) => api.get('/bookings', { headers: { Authorization: `Bearer ${token}` } });
export const createBooking = (token, booking) => api.post('/bookings', booking, { headers: { Authorization: `Bearer ${token}` } });
export const cancelBooking = (token, bookingId) => api.patch(`/bookings/${bookingId}/cancel`, null, { headers: { Authorization: `Bearer ${token}` } });
export const acceptBooking = (token, bookingId) => api.patch(`/bookings/${bookingId}/accept`, null, { headers: { Authorization: `Bearer ${token}` } });
export const declineBooking = (token, bookingId) => api.patch(`/bookings/${bookingId}/decline`, null, { headers: { Authorization: `Bearer ${token}` } });
export const fetchServices = (token) => api.get('/services', { headers: { Authorization: `Bearer ${token}` } });
export const createService = (token, service) => api.post('/services', service, { headers: { Authorization: `Bearer ${token}` } });
export const fetchMarketplace = (token) => api.get('/marketplace', { headers: { Authorization: `Bearer ${token}` } });
export const fetchProfile = (token) => api.get('/users/profile', { headers: { Authorization: `Bearer ${token}` } });
export const fetchDashboard = (token) => api.get('/users/dashboard', { headers: { Authorization: `Bearer ${token}` } });
export const fetchNotifications = (token) => api.get('/users/notifications', { headers: { Authorization: `Bearer ${token}` } });
export const fetchReviews = (token) => api.get('/users/reviews', { headers: { Authorization: `Bearer ${token}` } });
export const fetchLocations = (token) => api.get('/locations', { headers: { Authorization: `Bearer ${token}` } });
export const fetchProfessionalsRandom = (token, count = 5) => api.get('/professionals/random?count=' + count, { headers: { Authorization: `Bearer ${token}` } });
export const upsertMyLocation = (token, location) => api.post('/locations/me', location, { headers: { Authorization: `Bearer ${token}` } });
export const fetchAvailabilities = (token) => api.get('/availabilities', { headers: { Authorization: `Bearer ${token}` } });
export const createAvailability = (token, availability) => api.post('/availabilities', availability, { headers: { Authorization: `Bearer ${token}` } });
export const fetchMessages = (token) => api.get('/messages', { headers: { Authorization: `Bearer ${token}` } });
export const fetchMessageContacts = (token) => api.get('/messages/contacts', { headers: { Authorization: `Bearer ${token}` } });
export const sendMessage = (token, message) => api.post('/messages', message, { headers: { Authorization: `Bearer ${token}` } });
export const fetchConversation = (token, userId) => api.get(`/messages/conversation/${userId}`, { headers: { Authorization: `Bearer ${token}` } });
export const markMessageAsRead = (token, messageId) => api.patch(`/messages/${messageId}/read`, {}, { headers: { Authorization: `Bearer ${token}` } });
export const getUnreadCount = (token) => api.get('/messages/unread/count', { headers: { Authorization: `Bearer ${token}` } });
export const shareAppointmentInfo = (token, data) => api.post('/messages/share-appointment', data, { headers: { Authorization: `Bearer ${token}` } });

// WebSocket support for real-time messaging
export const createWebSocketConnection = (token) => {
  const WS_URL = process.env.EXPO_PUBLIC_WS_URL || 'ws://localhost:3000/ws';
  const wsUrl = `${WS_URL}?token=${token}`;
  return new WebSocket(wsUrl);
};
export const fetchSubscriptions = (token) => api.get('/subscriptions', { headers: { Authorization: `Bearer ${token}` } });
export const createSubscription = (token, subscription) => api.post('/subscriptions', subscription, { headers: { Authorization: `Bearer ${token}` } });
export const checkoutPayment = (token, payment) => api.post('/payments/checkout', payment, { headers: { Authorization: `Bearer ${token}` } });

export const fetchHistoryWithMap = (token) => api.get('/history/map', { headers: { Authorization: `Bearer ${token}` } });
export const fetchBookingDetails = (token, bookingId) => api.get(`/history/${bookingId}/details`, { headers: { Authorization: `Bearer ${token}` } });
export const addBookingReport = (token, bookingId, report) => api.post(`/history/${bookingId}/report`, { report }, { headers: { Authorization: `Bearer ${token}` } });
export const fetchHistoryStats = (token) => api.get('/history/stats', { headers: { Authorization: `Bearer ${token}` } });

export default api;
