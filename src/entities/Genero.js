import { EntitySchema } from 'typeorm';

export class Genero {
  constructor(nombre) {
    this.nombre = nombre;
  }
}

export const GeneroSchema = new EntitySchema({
  name: 'Genero',
  target: Genero,
  tableName: 'genero',
  columns: {
    id:     { type: 'integer', primary: true, generated: true },
    nombre: { type: 'varchar', length: 50, unique: true },
  },
  // TODO fase 2: descomentar cuando Juego tenga la relación genero
  // relations: {
  //   juegos: { type: 'one-to-many', target: 'Juego', inverseSide: 'genero' },
  // },
});
