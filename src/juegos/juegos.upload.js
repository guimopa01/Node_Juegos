import multer from 'multer';
import fs from 'node:fs/promises';
import path from 'node:path';
import { HttpError } from '../errors.js';

// Las portadas se guardan en src/public/uploads, que Express sirve como estáticos:
// el fichero juego-3-1712345678.jpg se ve en http://localhost:3000/uploads/juego-3-1712345678.jpg
export const UPLOADS_DIR = path.join(import.meta.dirname, '..', 'public', 'uploads');

// Tipos de imagen permitidos y la extensión que les ponemos.
// Nunca usamos el nombre original del fichero: podría traer "../" o una extensión peligrosa.
const TIPOS = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp', 'image/gif': '.gif' };
const MAX_MB = 2;

const upload = multer({
  storage: multer.diskStorage({
    destination: UPLOADS_DIR,
    filename: (req, file, cb) => cb(null, `juego-${req.params.id}-${Date.now()}${TIPOS[file.mimetype]}`),
  }),
  limits: { fileSize: MAX_MB * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (TIPOS[file.mimetype]) return cb(null, true);
    cb(new HttpError(400, 'La portada debe ser una imagen JPG, PNG, WEBP o GIF'));
  },
}).single('portada'); // nombre del campo <input type="file" name="portada">

// Middleware: procesa el formulario multipart y deja el fichero en req.file.
// Traducimos los errores de multer a HttpError 400 para que los trate el errorHandler.
export function uploadPortada(req, res, next) {
  upload(req, res, async (err) => {
    if (err instanceof multer.MulterError) {
      const msg = err.code === 'LIMIT_FILE_SIZE' ? `La imagen no puede superar los ${MAX_MB} MB` : err.message;
      return next(new HttpError(400, msg));
    }
    if (err) return next(err);
    if(!req.file) return next();
    try {
      const fichero = await fs.open(req.file.path, 'r');
      const buffer = Buffer.alloc(12);
      await fichero.read(buffer, 0, 12, 0);
      await fichero.close();
      let valido = false;
      
      if(req.file.mimetype === 'image/jpeg'){
        valido = buffer[0] === 255 && buffer[1] === 216 && buffer[2] === 255;
      }
      if(req.file.mimetype === 'image/png'){
        valido = buffer.subarray(0, 4).toString('hex') === '89504e47';
      }
      if (req.file.mimetype === 'image/gif') {
        valido = buffer.toString('ascii', 0, 3) === 'GIF';
      }
      if (req.file.mimetype === 'image/webp') {
        valido = buffer.toString('ascii', 0, 4) === 'RIFF' &&
                 buffer.toString('ascii', 8, 12) === 'WEBP';
      }
      if (!valido) {
        await fs.rm(req.file.path);
        return next(new HttpError(400, 'Formato de imagen incorrecto'));
      }
      next();
    } catch (error) {
      await fs.rm(req.file.path, { force: true }).catch(() => {});
      next(error);
    }
  });
}

// Borra una portada del disco (si no existe, no pasa nada)
export async function borrarPortada(nombre) {
  if (!nombre) return;
  await fs.rm(path.join(UPLOADS_DIR, path.basename(nombre)), { force: true });
}
