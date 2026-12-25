import { EntitySchema } from 'typeorm';

export const ESTADOS = ['pendiente', 'jugando', 'completado', 'abandonado'];

export class Entrada {
  constructor(user, juego, estado = 'pendiente') {
    this.user = user;
    this.juego = juego;
    this.estado = estado;
  }
}

// TODO fase 4: completar columnas, relaciones (user, juego) y unique (user, juego)
export const EntradaSchema = new EntitySchema({
  name: 'Entrada',
  target: Entrada,
  tableName: 'biblioteca',
  columns: {
    id: { type: 'integer', primary: true, generated: true },
  },
});
