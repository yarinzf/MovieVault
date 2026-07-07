import axios from 'axios';

const api = axios.create({ baseURL: '/api' });

api.interceptors.request.use(config => {
  const token = localStorage.getItem('mcc_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export type ActivityType =
  | 'created' | 'updated' | 'deleted'
  | 'favorited' | 'unfavorited' | 'status_changed' | 'review_updated';

export interface ActivityItem {
  _id: string;
  type: ActivityType;
  movieTitle: string;
  movieId?: string;
  message?: string;
  createdAt: string;
}

export interface ActivityDraft {
  type: ActivityType;
  movieTitle: string;
  movieId?: string;
  message?: string;
}

export const activityApi = {
  list: (): Promise<ActivityItem[]> =>
    api.get<ActivityItem[]>('/activity').then(r => r.data),

  create: (draft: ActivityDraft): Promise<ActivityItem> =>
    api.post<ActivityItem>('/activity', draft).then(r => r.data),
};
