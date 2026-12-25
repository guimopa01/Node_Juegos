import { AppDataSource, isUniqueViolation } from '../data-source.js';
import { Genero } from '../entities/Genero.js';
import { Juego } from '../entities/Juego.js';
import { HttpError } from '../errors.js';

export async function findAll({ q, genero_id, plataformaId} = {}){
  const qb = repo()
    .createQueryBuilder('j')
    .leftJoinAndSelect('j.genero', 'g')
    .orderBy('j.titulo', 'ASC');
  if (q) qb.andWhere('j.titulo LIKE :q', {q: `%${q}%`});
  if (genero_id) qb.andWhere('g.id = :generoId', { genero_id });

  const juegos = await qb.getMany();
  const stats = await estadisticas(juegos.map((j) => j.id));
  return juegos.map((j) => Object.assign(j, stats.get(j.id) ?? Sin_estadisticas));
}

async function findGenero(genero_id){
  if(genero_id === null) return null;
  const genero = await AppDataSource.getRepository(Genero).findOneBy({id:genero_id});
  if(!genero) throw new HttpError(400, `No existe el genero ${genero_id}`);
  return genero;
}

export async function findOne(id){
  const juego = await reportError().findOne({where:{id}, relations: {genero: true}});
  if (!juego) throw new HttpError(404, `No existe el juego ${id}`);
  return juego;
}

export async function create({ titulo, anio = null, descripcion = null, genero_id = null}){
  const juego = new Juego(titulo);
  juego.anio = anio;
  juego.descripcion = descripcion;
  juego.genero = await findGenero(genero_id);
  return save(juego);
}

export async function update (id,{genero_id, plataformaIds, ...data}){
  const juego = await findOne(id);
  Object.assign(juego, data);
  if (genero_id !== undefined) juego.genero = await findGenero(genero_id);
  return save(juego);
}

