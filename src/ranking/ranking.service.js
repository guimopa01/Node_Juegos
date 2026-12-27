import { AppDataSource } from '../data-source.js';
import { Juego } from '../entities/Juego.js';
import { Genero } from '../entities/Genero.js';
import { User } from '../entities/User.js';

const TOP = 10;

const numeros = (rows) => rows.map((r) => ({ ...r, valor: Number(r.valor), ...(r.votos !== undefined && {
  votos: Number(r.votos)
})}));

function base() {
  return AppDataSource.getRepository(Juego)
    .createQueryBuilder('j')
    .innerJoin('j.entradas', 'e')
    .select('j.id', 'id')
    .addSelect('j.titulo', 'titulo')
    .addSelect('j.portada', 'portada')
    .groupBy('j.id')
    .limit(TOP);
}

export async function mejorValorados({ minVotos = 2 } = {}) {
  return numeros(await base()
    .addSelect('ROUND(AVG(e.nota), 1)', 'valor')
    .addSelect('COUNT(e.nota)', 'votos')
    .having('COUNT(e.nota) >= :minVotos', { minVotos })
    .orderBy('valor', 'DESC')
    .addOrderBy('votos', 'DESC')
    .getRawMany());
}

export async function masJugados() {
  return numeros(await base()
    .addSelect('SUM(e.horas)', 'valor')
    .having('SUM(e.horas) > 0')
    .orderBy('valor', 'DESC')
    .getRawMany());
}

export async function masPopulares() {
  return numeros(await base()
    .addSelect('COUNT(e.id)', 'valor')
    .orderBy('valor', 'DESC')
    .addOrderBy('j.titulo', 'ASC')
    .getRawMany());
}

export async function generosMasJugados(){
  return numeros(await AppDataSource.getRepository(Genero)
  .createQueryBuilder('g')
  .innerJoin('g.juegos', 'e')
  .innerJoin('e.entradas', 'j')
  .select('g.id', 'id')
  .addSelect('g.nombre', 'titulo')
  .addSelect('SUM(j.horas)', 'valor')
  .groupBy('g.id')
  .having('SUM(j.horas) > 0')
  .orderBy('valor', 'DESC')
  .limit(TOP)
  .getRawMany()
);

}

export async function usersCompletados(){
  return numeros(await AppDataSource.getRepository(User)
  .createQueryBuilder('g')
  .innerJoin('g.entradas', 'e')
  .select('g.id', 'id')
  .addSelect('g.name', 'titulo')
  .addSelect('COUNT(e.id)', 'valor')
  .where('e.estado = :estado', { estado: 'completado' })
  .groupBy('g.id')
  .orderBy('valor', 'DESC')
  .limit(TOP)
  .getRawMany()
);
}