import express from 'express';
import authRoutes from './auth.js';
import bookingRoutes from './bookings.js';
import serviceRoutes from './services.js';
import marketplaceRoutes from './marketplace.js';
import userRoutes from './users.js';
import locationRoutes from './locations.js';
import availabilityRoutes from './availabilities.js';
import messageRoutes from './messages.js';
import subscriptionRoutes from './subscriptions.js';
import paymentRoutes from './payments.js';
import historyRoutes from './history.js';
import reminderRoutes from './reminders.js';
import slotsRoutes from './slots.js';
import professionalsRoutes from './professionals.js';

const router = express.Router();

router.use('/auth', authRoutes);
router.use('/bookings', bookingRoutes);
router.use('/services', serviceRoutes);
router.use('/marketplace', marketplaceRoutes);
router.use('/users', userRoutes);
router.use('/locations', locationRoutes);
router.use('/availabilities', availabilityRoutes);
router.use('/messages', messageRoutes);
router.use('/subscriptions', subscriptionRoutes);
router.use('/payments', paymentRoutes);
router.use('/history', historyRoutes);
router.use('/reminders', reminderRoutes);
router.use('/slots', slotsRoutes);
router.use('/professionals', professionalsRoutes);
// verificationRoutes removed for minimal patch

export default router;
