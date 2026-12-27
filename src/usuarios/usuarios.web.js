import { Router } from 'express';
import { parseId } from '../validation.js';
import * as service from './usuarios.service.js';

const router = Router();

router.get('/', async (req, res) => {
  res.render('usuarios/index', {
    title: 'Usuarios',
    usuarios: await service.findAll(),
  });
});

router.get('/actividad', async (req, res) => {
  res.render('usuarios/actividad', {
    title: 'Actividad',
    entradas: await service.actividad(req.user.id),
  });
});

router.get('/:id', async (req, res) => {
  const perfil = await service.findPerfil(parseId(req.params.id));
  res.render('usuarios/show', {
    title: `Perfil de ${perfil.nombre}`,
    perfil,
    miId: req.user.id,
    siguiendo: await service.comprobarSeguimiento(req.user.id, parseId(req.params.id)),
  });
});

router.post('/:id/unfollow', async (req, res) => {
  const id = parseId(req.params.id)
  await service.unfollow(req.user.id, id);
  res.redirect(`/usuarios/${id}`);
});

router.post('/:id/follow', async (req, res) => {
  const id = parseId(req.params.id)
  await service.follow(req.user.id, id);
  res.redirect(`/usuarios/${id}`);
});

export default router;