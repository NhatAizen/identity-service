export class AuthResponse {
  message!: string;
  token?: string;
  user?: { id: number; email: string };
}
