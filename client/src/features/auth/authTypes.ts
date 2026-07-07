export interface AuthUser {
  _id: string;
  name: string;
  email: string;
  createdAt: string;
}

export interface AuthState {
  user:    AuthUser | null;
  token:   string | null;
  loading: boolean;
  error:   string | null;
}
