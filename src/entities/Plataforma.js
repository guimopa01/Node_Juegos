import { EntitySchema } from 'typeorm';

export class Plataforma {
  constructor(nombre) {
    this.nombre = nombre;
  }
}

// TODO fase 1: añadir la columna nombre (varchar, 50, unique)
// TODO fase 3: añadir la relación N:M con Juego (inverseSide: 'plataformas')
export const PlataformaSchema = new EntitySchema({
  name: 'Plataforma',
  target: Plataforma,
  tableName: 'plataforma',
  columns: {
    id: { type: 'integer', primary: true, generated: true },
    nombre: { type: 'varchar', length: 50, unique: true },
  },
  relations: {
    juegos: { 
      type: 'many-to-many', 
      target: 'Juego', inverseSide: 'plataformas'
    },
  },
});
