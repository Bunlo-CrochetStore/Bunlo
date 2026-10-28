import { Router } from 'express';
import { createCheckoutSession } from './checkoutController.js';
import { checkoutRateLimiter } from '../../middleware/security.js';

const router = Router();

router.post('/session', checkoutRateLimiter, createCheckoutSession);

export default router;
