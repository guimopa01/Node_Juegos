import { AppDataSource, isUniqueViolation } from '../data-source.js';
import { Plataforma } from '../entities/Plataforma.js';
import { HttpError, todo } from '../errors.js';
import { In } from 'typeorm';

const repo = () => AppDataSource.getRepository(Plataforma);

async function save(plataforma) {
  try {
    return await repo().save(plataforma);
  } catch (e) {
    if (isUniqueViolation(e)) throw new HttpError(409, 'Ya existe una plataforma con ese nombre');
    throw e;
  }
}

// llamada al repositorio para buscar todas las plataformas y ordenarlas por nombre de forma ascendente
// cuenta cuantos juegos tiene cada plataforma
export async function findAll() {
  const rows = await repo()
  .createQueryBuilder('p')
  .leftJoin('p.juegos', 'j')
  .select('p.id', 'id')
  .addSelect('p.nombre', 'nombre')
  .addSelect('COUNT(j.id)', 'numJuegos')
  .groupBy('p.id')
  .orderBy('p.nombre', 'ASC')
  .getRawMany();
  return rows.map((r) => ({ ...r, numJuegos: Number(r.numJuegos)}));
}

// se guarda en plataforma la busqueda de un id en concreto 
// en caso de que no exista sale un mensaje de que no existe y en caso contrario lo devuelve
export async function findOne(id) {
  const plataforma = await repo().findOneBy({ id });
  if (!plataforma) throw new HttpError(404, `No existe la plataforma ${id}`);
  return plataforma;
}

//recibe un array de ids de las plataformas y busca esas plataformas en el repositorio
export async function findByIds(ids) {
  if (ids.length === 0) return [];
  const plataformas = await repo().findBy({ id: In(ids)});
  if (plataformas.length !== ids.length){
    const encontrados = plataformas.map((p) => p.id);
    const faltan = ids.filter((id) => !encontrados.includes(id));
    throw new HttpError(400, `No existen las plataformas: ${faltan.join(', ')}`);
  }
  return plataformas;
}

export function create({ nombre }) {
  return save(new Plataforma(nombre));
}

// utiliza la funciona de encontrar un id en concreto
// copio los datos nuevos en el objeto que acabo de buscar y guardo los cambios
export async function update(id, data) {
  const plataforma = await findOne(id);
  Object.assign(plataforma, data);
  return save(plataforma);
}

//utiliza la funcion de encontrar un id en concreto y cuando lo encuentra se accede al repositorio para borrarlo
export async function remove(id) {
  const plataforma = await findOne(id);
  await repo().remove(plataforma);
}