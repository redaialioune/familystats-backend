export type Provider = "Google";
export type User = {
  id: number,
  username: string;
  email: string;
  photo?: string;
  createdAt: Date;
};