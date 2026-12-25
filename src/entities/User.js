import { EntitySchema } from 'typeorm';

export class User {
  constructor(email, passwordHash, name, role = 'user') {
    this.email = email;
    this.passwordHash = passwordHash;
    this.name = name;
    this.role = role;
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
