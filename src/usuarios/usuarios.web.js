import { Router } from 'express';
import { parseId } from '../validation.js';
import * as service from './usuarios.service.js';

const router = Router();
router.get('/:id', async (req, res) => {
  const perfil = await service.findPerfil(parseId(req.params.id));
  res.render('usuarios/show', {
    title: `Perfil de ${perfil.nombre}`,
    perfil,
  });
});

export default router;