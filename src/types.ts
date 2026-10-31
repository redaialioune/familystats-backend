export type CommentIssuer = "Father" | "Mother";
export type Provider = "Google";
export interface User {
  id: number,
  username: string;
  email: string;
  photo: string | null;
  createdAt: Date;
};

export interface Member {
  id: number;
  userId: number;
  firstName: string;
  familyName: string;
  born: Date;
  behaviour: number;
  createdAt: Date;
}

export interface Mischief {
  id: number;
  memberId: number;
  deduction: number;
  comment: string;
  createdAt: Date;
}

export interface MemberPostRequest {
  firstName: string;
  familyName: string;
  born: string; // date automatically gets converted to string in JS
}

export interface MemberPatchRequest {
  firstName?: string;
  familyName?: string;
  born?: string;
  deduction?: number;
}

export interface MischiefPostRequest {
  comment: string;
  deduction: number;
}

export interface MischiefPatchRequest {
  comment: string;
  deduction: number;
}