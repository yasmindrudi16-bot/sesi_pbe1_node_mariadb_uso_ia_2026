const express = require('express');
const router = express.Router();

const usuario = require('./controllers/usuario');
const usoia = require('./controllers/usoia');

// Usuários
router.post('/usuarios', usuario.cadastrar);
router.get('/usuarios', usuario.listar);
router.get('/usuarios/:id', usuario.buscarPorId);
router.put('/usuarios/:id', usuario.atualizar);
router.delete('/usuarios/:id', usuario.excluir);

// Login
router.post('/login', usuario.login);

// Usos de IA
router.post('/usoia', usoia.cadastrar);
router.get('/usoia', usoia.listar);
router.get('/usoia/resumo/risco', usoia.resumoRiscos);
router.get('/usoia/:id', usoia.buscarPorId);
router.put('/usoia/:id', usoia.atualizar);
router.delete('/usoia/:id', usoia.excluir);

module.exports = router;
