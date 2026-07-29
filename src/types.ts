export type Provider = "Google";
export interface User {
  id: number,
  username: string;
  email: string;
  photo: string | null;
  createdAt: Date;
};