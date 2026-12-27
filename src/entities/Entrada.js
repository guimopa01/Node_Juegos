import { EntitySchema, JoinColumn, JoinTable } from 'typeorm';

export const ESTADOS = ['pendiente', 'jugando', 'completado', 'abandonado'];

export class Entrada {
  constructor(user, juego, estado = 'pendiente') {
    this.user = user;
    this.juego = juego;
    this.estado = estado;
  }
}

export const EntradaSchema = new EntitySchema({
  name: 'Entrada',
  target: Entrada,
  tableName: 'biblioteca',
  columns: {
    id: { type: 'integer', primary: true, generated: true },
    estado: { type: 'varchar', length: 20, default: 'pendiente'},
    nota: {type: 'integer', nullable: true},
    horas: {type: 'integer', default: 0},
    resena: { type: 'text', nullable: true},
    updatedAt: {type: 'datetime', name: 'updated_at', updateDate: true},
  },
  relations:{
    user:{
      type: 'many-to-one',
      target: 'User',
      inverseSide: 'entradas',
      joinColumn: {name: 'user_id'},
      nullable: false,
      onDelete: 'CASCADE',
    },
    juego: {
      type: 'many-to-one',
      target: 'Juego',
      inverseSide: 'entradas',
      joinColumn: { name: 'juego_id'},
      nullable: false,
      onDelete: 'CASCADE',
    },
    likes: {
      type: 'many-to-many',
      target: 'User',
      inverseSide: 'resenasLike',
      joinTable:{
        name: 'resena_like',
        joinColumn:{
          name: 'entrada_id'
        },
        inverseJoinColumn: {
          name: 'user_id'
        },
      },
    },
  },
  uniques: [{
    name: 'UQ_biblioteca_user_juego', 
    columns: ['user', 'juego']}],
});
