import { EntitySchema } from 'typeorm';

export const ROLES = ['user', 'admin'];

export class User {
  constructor(name, email, passwordHash, role = 'user') {
    this.name = name;
    this.email = email;
    this.passwordHash = passwordHash;
    this.role = role;
  }

  toPublic() {
    return { id: this.id, name: this.name, email: this.email, role: this.role };
  }
}
export const UserSchema = new EntitySchema({
  name: 'User',
  target: User,
  tableName: 'user',
  columns: {
    id:           { type: 'integer', primary: true, generated: true },
    email:        { type: 'varchar', length: 255, unique: true },
    passwordHash: { type: 'varchar', length: 255, name: 'password_hash' },
    name:         { type: 'varchar', length: 100 },
    role:         { type: 'varchar', length: 10, default: 'user' },
    createdAt:    { type: 'datetime', name: 'created_at', createDate: true },
  },
  // TODO fase 4: descomentar cuando Entrada tenga la relación user
  // relations: {
  //   entradas: { type: 'one-to-many', target: 'Entrada', inverseSide: 'user' },
  // },
});
