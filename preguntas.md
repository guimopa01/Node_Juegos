# Fase 1

## Comprobaciones 

Funciona correctamente la creacion, modificacion y edicion de plataformas

## Preguntas

1. **¿Por qué `findOne` es `async` y `findAll` no, si las dos consultan la base de datos?**
*(Pista: ¿qué devuelve `repo().find()`? ¿Qué hace `findOne` **después** de consultar?)*

Porque findOne tiene que esperar la respuesta de la consulta y findall lo busca todo, asi que no tiene que esperar nada

2. **En `plataformas.api.js`, ¿por qué `GET /api/plataformas` no lleva `requireAdmin` y `POST` sí?**

Porque asi cualquiera que inicie sesion puede ver las plataformas, pero solo el admin las puede crear y modificar

---

# Fase 2

## Comprobaciones

Tenia unos cuantos errores en el catalogo pero ya estan solucionados.
Ahora ya se pueden crear juegos y categorias sin problemas

## Preguntas

1. **Busca en `juegos.web.js` la ruta `GET /new`. 
¿Por qué tiene que estar escrita **antes** que `GET /:id`?**

Tiene que ir antes porque si no creeria que new es el id

2. **En `findAll`, ¿qué pasaría si usaras `innerJoinAndSelect('j.genero', 'g')` 
en lugar de `leftJoinAndSelect`? Pruébalo con un juego sin género.**

Si cambiamos a innerjoin dejarian de salirnos los juegos que no tienen genero, porque el innerjoin solo
permite datos que coincidan en las 2 tablas

---

# Fase 3

## Comprobaciones

Funciona correctamente las plataformas y su filtro

---

# Fase 4

## Comprobaciones

`npm run seed`

* **Admin:** `admin@gmail.com (123456789)`
* **Usuarios:**
  * `guille@gmail.com`
  * `xavi@gmail.com`
  * `paco@gmail.com`

Todas las comprobaciones salieron correctamente incluido el error 404

## Preguntas

1. **¿Qué diferencia hay entre la tabla `juego_plataforma` y la tabla `biblioteca`? ¿Por qué una es una entidad y la otra no?**

juego_plataforma solo guarda ids y la otra es una entidad que almacena datos propios

2. **Si quisiéramos guardar *la fecha* en que se añadió cada plataforma a cada juego, ¿qué tendríamos que cambiar?**

Tendriamos que crear un entidad intermedia con juego plataforma

3. **¿Por qué `findOne` responde 404 (y no 403) cuando la entrada es de otro usuario?**

Con 404 estamos dando a entender que no existe en la biblioteca

---

# Fase 5

## Comprobaciones

Las notas y el ranking se actualizan correctamente

## Preguntas

1. **En `mejorValorados`, ¿qué pasa si cambias `COUNT(e.nota)` por `COUNT(e.id)` en el `having`? Piensa en Portal 2.**

Cuenta las entradas totales y no la nota, asi que saldrian juegos que no estan puntuados

2. **¿Por qué `masJugados` necesita `HAVING SUM(e.horas) > 0` y `masPopulares` no necesita ningún `HAVING`?**

Porque uno filtra por numero preciso de horas y el otro cuenta las bibliotecas

3. **¿Podrías escribir el `having` de `masJugados` como un `where`? ¿Por qué?**

No porque where no permite utilizar sum

---

# Fase 6 

## Comprobaciones

Las portadas de los juegos se muestran y se guardan en la zona indicada

---

# Fase 7

## Tareas

7.2 - 10. Lista de deseos **¿Por qué aquí no hace falta una entidad intermedia? ¿Y si quisieras guardar la fecha en que lo añadiste?**

En la lista de deseos no necesitamos otra entidad porque no estamos añadiendo ningun 
atributo extra, pero si queremos añadir fecha si que necesitariamos una entidad extra.

Tuve algunos problemas con el juego aleatorio y los likes, pero ahora todo funciona correctamente