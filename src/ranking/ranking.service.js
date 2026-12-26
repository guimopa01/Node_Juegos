import { AppDataSource } from '../data-source.js';
import { Juego } from '../entities/Juego.js';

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
