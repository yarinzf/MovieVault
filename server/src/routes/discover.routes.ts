import { Router } from 'express';
import { requireAuth } from '../middleware/auth';
import { searchMovies, getMovieDraft } from '../controllers/discover.controller';

const router = Router();

router.use(requireAuth);

router.get('/search',       searchMovies);
router.get('/movie/:tmdbId', getMovieDraft);

export default router;
