import { Database } from 'better-sqlite3';

export interface User { id: number; email: string; passwordHash: string; role: 'user' | 'admin' }
export interface UserRepository {
  create(email: string, passwordHash: string, role?: 'user' | 'admin'): User;
  findByEmail(email: string): User | undefined;
  findById(id: number): User | undefined;
}

export class SqliteUserRepository implements UserRepository {
  constructor(private readonly db: Database) {}
  create(email: string, passwordHash: string, role: 'user' | 'admin' = 'user'): User {
    const result = this.db.prepare('INSERT INTO users (email, password_hash, role) VALUES (?, ?, ?)').run(email, passwordHash, role);
    return this.findById(Number(result.lastInsertRowid))!;
  }
  findByEmail(email: string): User | undefined {
    return this.db.prepare('SELECT id, email, password_hash as passwordHash, role FROM users WHERE email = ?').get(email) as User | undefined;
  }
  findById(id: number): User | undefined {
    return this.db.prepare('SELECT id, email, password_hash as passwordHash, role FROM users WHERE id = ?').get(id) as User | undefined;
  }
}
