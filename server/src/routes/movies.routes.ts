import { Router } from 'express';
import { requireAuth } from '../middleware/auth';
import {
  listMovies,
  getMovie,
  createMovie,
  updateMovie,
  deleteMovie,
} from '../controllers/movies.controller';

const router = Router();

// Every movie route requires a valid JWT.
router.use(requireAuth);

router.get('/',     listMovies);
router.get('/:id',  getMovie);
router.post('/',    createMovie);
router.put('/:id',  updateMovie);
router.delete('/:id', deleteMovie);

export default router;
