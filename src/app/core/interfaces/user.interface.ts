export interface User {
  id: string;
  name: string;
  avatar: string;
  selected?: boolean;
  email?: string;
  token?: string;
  role?: string;
}
