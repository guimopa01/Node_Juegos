import { EntitySchema } from 'typeorm';

export class Juego {
  constructor(titulo) {
    this.titulo = titulo;
  }
}

// TODO fase 2: completar columnas (titulo, anio, descripcion, portada) y relación N:1 con Genero
// TODO fase 3: añadir relación N:M con Plataforma (joinTable: juego_plataforma)
// TODO fase 4: añadir relación 1:N con Entrada
export const JuegoSchema = new EntitySchema({
  name: 'Juego',
  target: Juego,
  tableName: 'juego',
  columns: {
    id: { type: 'integer', primary: true, generated: true },
    titulo: { type: 'varchar', lenght: 150, unique: true},
    anio: { type: 'integer', nullable: true},
    descripcion: { type: 'text', nullable: true},
    portada: { type: 'varchar', nullable: true},
  },
  relations:{
    genero:{
      type: 'many-to-one',
      target: 'Genero',
      inverseSide: 'juegos',
      joinColumn: { name: 'genero_id'},
      nullable: true,
      onDelete: 'RESTRICT',  }, // NO SE PUEDE BORRAR UN GENERO QUE TENGA JUEGOS ASOCIADOS
    },
});
