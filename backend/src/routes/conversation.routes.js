import { Router } from 'express';
import { requireAuth } from '../middleware/auth.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import { sendMessageValidator } from '../validators/conversation.validator.js';

const router = Router();

router.post("/", requireAuth, sendMessageValidator, validate)

export default router;