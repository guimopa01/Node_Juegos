import { AppDataSource, isUniqueViolation } from '../data-source.js';
import { Plataforma } from '../entities/Plataforma.js';
import { HttpError, todo } from '../errors.js';

const repo = () => AppDataSource.getRepository(Plataforma);

async function save(plataforma) {
  try {
    return await repo().save(plataforma);
  } catch (e) {
    if (isUniqueViolation(e)) throw new HttpError(409, 'Ya existe una plataforma con ese nombre');
    throw e;
  }
}

export function findAll() {
  todo('fase 1');
}

export async function findOne(id) {
  todo('fase 1');
}

export async function findByIds(ids) {
  todo('fase 3');
}

export function create({ nombre }) {
  return save(new Plataforma(nombre));
}

export async function update(id, data) {
  todo('fase 1');
}

export async function remove(id) {
  todo('fase 1');
}
