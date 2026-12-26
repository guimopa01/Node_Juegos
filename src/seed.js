// Datos de ejemplo: npm run seed
// ¡OJO! Borra la base de datos y la vuelve a crear desde cero.
import bcrypt from 'bcryptjs';
import { AppDataSource } from './data-source.js';
import { Entrada } from './entities/Entrada.js';
import { Genero } from './entities/Genero.js';
import { Juego } from './entities/Juego.js';
import { Plataforma } from './entities/Plataforma.js';
import { User } from './entities/User.js';

await AppDataSource.initialize();
await AppDataSource.synchronize(true); // true = DROP de todas las tablas antes de crearlas

const save = (Entity, objs) => AppDataSource.getRepository(Entity).save(objs);

// ---------- Géneros y plataformas ----------
const generos = Object.fromEntries(
  (await save(Genero, ['Metroidvania', 'RPG', 'Plataformas', 'Shooter', 'Sandbox', 'Aventura', 'Simulación']
    .map((n) => new Genero(n)))).map((g) => [g.nombre, g]),
);
const plataformas = Object.fromEntries(
  (await save(Plataforma, ['PC', 'PlayStation 5', 'Xbox Series', 'Nintendo Switch', 'Móvil', 'GBA']
    .map((n) => new Plataforma(n)))).map((p) => [p.nombre, p]),
);

// ---------- Juegos ----------
// [título, año, género, plataformas, descripción]
const datos = [
  ['Hollow Knight', 2017, 'Metroidvania', ['PC', 'Nintendo Switch', 'PlayStation 5', 'Xbox Series'], 'Metroidvania de exploración en un reino de insectos en ruinas.'],
  ['Hollow Knight: Silksong', 2025, 'Metroidvania', ['PC', 'Nintendo Switch', 'PlayStation 5', 'Xbox Series'], 'Continuación de Hollow Knight protagonizada por Hornet.'],
  ['Elden Ring', 2022, 'RPG', ['PC', 'PlayStation 5', 'Xbox Series'], 'Mundo abierto de fantasía oscura con combates muy exigentes.'],
  ['Pokémon Esmeralda', 2004, 'RPG', ['GBA'], 'Aventura clásica de Hoenn con Rayquaza y el Frente de Batalla.'],
  ['Leyendas Pokémon: Z-A', 2022, 'RPG', ['Nintendo Switch'], 'Segundo juego de la saga Leyendas Pokémon.'],
  ['Celeste', 2018, 'Plataformas', ['PC', 'Nintendo Switch', 'PlayStation 5', 'Xbox Series'], 'Plataformas exigentes escalando la montaña Celeste.'],
  ['Fortnite', 2017, 'Shooter', ['PC', 'PlayStation 5', 'Xbox Series', 'Nintendo Switch', 'Móvil'], 'Battle Royale y modos creativos multijugador.'],
  ['Minecraft', 2011, 'Sandbox', ['PC', 'PlayStation 5', 'Xbox Series', 'Nintendo Switch', 'Móvil'], 'Construye, explora y sobrevive en un mundo de bloques.'],
  ['Zelda: Breath of the Wild', 2017, 'Aventura', ['Nintendo Switch'], 'Explora Hyrule con libertad total.'],
  ['Zelda: Tears of the Kingdom', 2023, 'Aventura', ['Nintendo Switch'], 'Secuela de Breath of the Wild con islas celestes y el subsuelo.'],
  ['Zelda: Ocarina of Time Remake', 2026, 'Aventura', ['Nintendo Switch'], 'Remake del clásico de Nintendo 64.'],
];
const juegos = Object.fromEntries((await save(Juego, datos.map(([titulo, anio, genero, plats, descripcion]) => {
  const j = new Juego(titulo);
  Object.assign(j, { anio, descripcion, genero: generos[genero], plataformas: plats.map((p) => plataformas[p]) });
  return j;
}))).map((j) => [j.titulo, j]));

// ---------- Usuarios (contraseña de todos: 123456789) ----------
const hash = await bcrypt.hash('123456789', 10);
const [, guille, xavi, paco] = await save(User, [
  new User('Admin', 'admin@gmail.com', hash, 'admin'),
  new User('Guille', 'guille@gmail.com', hash),
  new User('Xavi', 'xavi@gmail.com', hash),
  new User('Paco', 'paco@gmail.com', hash),
]);

// ---------- Bibliotecas ----------
// [usuario, juego, estado, nota, horas, reseña]
const entradas = [
  [guille, 'Hollow Knight', 'completado', 10, 62, 'Precioso y difícil. El mejor metroidvania.'],
  [guille, 'Zelda: Breath of the Wild', 'completado', 10, 110, 'Una obra maestra de mundo abierto.'],
  [guille, 'Pokémon Esmeralda', 'completado', 9, 50, null],
  [guille, 'Elden Ring', 'completado', 10, 187, 'Una obra maestra.'],
  [xavi, 'Hollow Knight', 'jugando', 9, 25, 'Muy adictivo.'],
  [xavi, 'Minecraft', 'completado', 9, 300, 'Clásico con amigos.'],
  [xavi, 'Fortnite', 'jugando', 8, 180, null],
  [xavi, 'Celeste', 'completado', 10, 20, 'Gran historia y música.'],
  [paco, 'Zelda: Breath of the Wild', 'completado', 9, 95, null],
  [paco, 'Elden Ring', 'abandonado', 5, 40, 'Demasiado difícil para mí.'],
  [paco, 'Zelda: Tears of the Kingdom', 'jugando', 10, 70, 'Construir cacharros es increíble.'],
  [paco, 'Leyendas Pokémon: Z-A', 'abandonado', 3, 15, 'No me gustó la jugabilidad.'],
  [paco, 'Fortnite', 'pendiente', null, 0, null],
];
await save(Entrada, entradas.map(([user, titulo, estado, nota, horas, resena]) => {
  const e = new Entrada(user, juegos[titulo], estado);
  Object.assign(e, { nota, horas, resena });
  return e;
}));

console.log(`Base de datos creada: ${datos.length} juegos, 4 usuarios, ${entradas.length} entradas.`);
console.log('Usuarios (contraseña 123456789): admin@gmail.com (admin), guille@gmail.com, xavi@gmail.com, paco@gmail.com');
await AppDataSource.destroy();