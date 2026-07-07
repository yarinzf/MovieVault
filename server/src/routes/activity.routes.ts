import { Router } from 'express';
import { requireAuth } from '../middleware/auth';
import { listActivity, createActivity } from '../controllers/activity.controller';

const router = Router();

router.use(requireAuth);
router.get('/',  listActivity);
router.post('/', createActivity);

export default router;
