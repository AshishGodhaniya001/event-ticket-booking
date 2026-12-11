import bcrypt from 'bcrypt';
import { z } from 'zod';
import { UserRepository } from '../repositories/userRepository';
import { AppError } from '../errors';

const registrationSchema = z.object({ email: z.string().email(), password: z.string().min(8) });

export class AuthService {
  constructor(private readonly users: UserRepository) {}
  async register(input: unknown) {
    const parsed = registrationSchema.safeParse(input);
    if (!parsed.success) throw new AppError(400, 'Valid email and password of at least 8 characters are required');
    const passwordHash = await bcrypt.hash(parsed.data.password, 10);
    const user = this.users.create(parsed.data.email.toLowerCase(), passwordHash, 'user');
    return { id: user.id, email: user.email, role: user.role };
  }
}
