import express from 'express';
import cors from 'cors';
import moviesRouter   from './routes/movies.routes';
import authRouter     from './routes/auth.routes';
import discoverRouter from './routes/discover.routes';
import activityRouter from './routes/activity.routes';

export function createApp() {
  const app = express();

  app.use(cors());
  app.use(express.json());

  app.use('/api/movies',   moviesRouter);
  app.use('/api/auth',     authRouter);
  app.use('/api/discover', discoverRouter);
  app.use('/api/activity', activityRouter);

  app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    console.error(err);
    res.status(500).json({ message: err.message || 'Server error' });
  });

  return app;
}
