import { HttpError } from '../errors.js';
import { AppDataSource, isUniqueViolation } from '../data-source.js';
import { Entrada, ESTADOS } from '../entities/Entrada.js';
import { Juego } from '../entities/Juego.js';

const repo = () => AppDataSource.getRepository(Entrada);

export function findAll(userId, { estado } = {}) {
  return repo().find({
    where: { user: { id: userId }, ...(estado && { estado }) },
    relations: { juego: { genero: true } },
    order: { updatedAt: 'DESC' },
  });
}

export function contarJugando(userId) {
  return repo().count({
    where: { user: { id: userId }, estado: 'jugando' },
  });
}

export async function resumen(userId) {
  const rows = await repo()
    .createQueryBuilder('e')
    .innerJoin('e.user', 'u')
    .select('e.estado', 'estado')
    .addSelect('COUNT(*)', 'total')
    .addSelect('SUM(e.horas)', 'horas')
    .where('u.id = :userId', { userId })
    .groupBy('e.estado')
    .getRawMany();
    
    const porEstado = Object.fromEntries(ESTADOS.map((e) => [e, 0]));
    let total = 0;
    let horas = 0;
    for (const row of rows) {
      porEstado[row.estado] = Number(row.total);
      total += Number(row.total);
      horas += Number(row.horas);
    }
    return { total, horas, porEstado };
}

export async function findOne(userId, id) {
  const entrada = await repo().findOne({
    where: { id, user: { id: userId } },
    relations: { juego: true },
  });
  if (!entrada) throw new HttpError(404, `No existe la entrada ${id} en tu biblioteca`);
  return entrada;
}

export function findByJuego(userId, juegoId) {
  return repo().findOne({
    where: { 
      user: { 
        id: userId }, 
        juego: { 
          id: juegoId } },
  });
}

export async function add(userId, { juegoId, ...data }) {
  const juego = await AppDataSource.getRepository(Juego).findOneBy({ id: juegoId });
  if (!juego) throw new HttpError(404, `No existe el juego ${juegoId}`);
  const entrada = new Entrada({ id: userId }, juego);
  Object.assign(entrada, data);
  try {
    return await repo().save(entrada);
  } catch (e) {
    if (isUniqueViolation(e)) throw new HttpError(409, `Ya existe el juego ${juegoId} en tu biblioteca`);
    throw e;
  }
}

export async function update(userId, id, data) {
  const entrada = await findOne(userId, id);
  Object.assign(entrada, data);
  return repo().save(entrada);
}

export async function remove(userId, id) {
  const entrada = await findOne(userId, id);
  return repo().remove(entrada);
}

export async function random(userId) {
  return repo()
    .createQueryBuilder('e')
    .innerJoin('e.user', 'u')
    .innerJoinAndSelect('e.juego', 'juego')
    .where('u.id = :userId', { userId })
    .andWhere('e.estado = :estado', { estado: 'pendiente'})
    .orderBy('RANDOM()')
    .limit(1)
    .getOne();
}