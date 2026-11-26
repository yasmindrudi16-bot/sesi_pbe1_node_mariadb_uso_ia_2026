const db = require('../db');
const bcrypt = require('bcryptjs');

function validarId(id) {
  return Number.isInteger(Number(id)) && Number(id) > 0;
}

// POST /api/usuarios
exports.cadastrar = async (req, res) => {
  try {
    const { nome, email, senha } = req.body;
    if (!nome || !email || !senha) {
      return res.status(400).json({ erro: 'Informe nome, email e senha.' });
    }

    const senhaHash = await bcrypt.hash(String(senha), 10);
    const [resultado] = await db.execute(
      'INSERT INTO usuario (nome, email, senha) VALUES (?, ?, ?)',
      [nome, email, senhaHash]
    );

    return res.status(201).json({
      mensagem: 'Usuário cadastrado com sucesso.',
      id: resultado.insertId
    });
  } catch (erro) {
    console.error('Erro ao cadastrar usuário:', erro);
    if (erro.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ erro: 'Este email já está cadastrado.' });
    }
    return res.status(500).json({ erro: 'Não foi possível cadastrar o usuário.' });
  }
};

// GET /api/usuarios
exports.listar = async (req, res) => {
  try {
    const [usuarios] = await db.execute(
      'SELECT id, nome, email FROM usuario ORDER BY id'
    );
    return res.status(200).json(usuarios);
  } catch (erro) {
    console.error('Erro ao listar usuários:', erro);
    return res.status(500).json({ erro: 'Não foi possível listar os usuários.' });
  }
};

// GET /api/usuarios/:id
exports.buscarPorId = async (req, res) => {
  try {
    if (!validarId(req.params.id)) {
      return res.status(400).json({ erro: 'ID inválido.' });
    }
    const [usuarios] = await db.execute(
      'SELECT id, nome, email FROM usuario WHERE id = ?',
      [req.params.id]
    );
    if (usuarios.length === 0) {
      return res.status(404).json({ erro: 'Usuário não encontrado.' });
    }
    return res.status(200).json(usuarios[0]);
  } catch (erro) {
    console.error('Erro ao buscar usuário:', erro);
    return res.status(500).json({ erro: 'Não foi possível buscar o usuário.' });
  }
};

// PUT /api/usuarios/:id
exports.atualizar = async (req, res) => {
  try {
    const { nome, email, senha } = req.body;
    if (!validarId(req.params.id)) {
      return res.status(400).json({ erro: 'ID inválido.' });
    }
    if (!nome || !email) {
      return res.status(400).json({ erro: 'Informe nome e email.' });
    }

    let sql = 'UPDATE usuario SET nome = ?, email = ?';
    const params = [nome, email];

    if (senha) {
      const senhaHash = await bcrypt.hash(String(senha), 10);
      sql += ', senha = ?';
      params.push(senhaHash);
    }
    sql += ' WHERE id = ?';
    params.push(req.params.id);

    const [resultado] = await db.execute(sql, params);
    if (resultado.affectedRows === 0) {
      return res.status(404).json({ erro: 'Usuário não encontrado.' });
    }
    return res.status(200).json({ mensagem: 'Usuário atualizado com sucesso.' });
  } catch (erro) {
    console.error('Erro ao atualizar usuário:', erro);
    if (erro.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ erro: 'Este email já pertence a outro usuário.' });
    }
    return res.status(500).json({ erro: 'Não foi possível atualizar o usuário.' });
  }
};

// DELETE /api/usuarios/:id
exports.excluir = async (req, res) => {
  try {
    if (!validarId(req.params.id)) {
      return res.status(400).json({ erro: 'ID inválido.' });
    }
    const [resultado] = await db.execute(
      'DELETE FROM usuario WHERE id = ?',
      [req.params.id]
    );
    if (resultado.affectedRows === 0) {
      return res.status(404).json({ erro: 'Usuário não encontrado.' });
    }
    return res.status(200).json({ mensagem: 'Usuário excluído com sucesso.' });
  } catch (erro) {
    console.error('Erro ao excluir usuário:', erro);
    if (erro.code === 'ER_ROW_IS_REFERENCED_2') {
      return res.status(409).json({
        erro: 'Este usuário possui registros de uso de IA. Exclua esses registros antes.'
      });
    }
    return res.status(500).json({ erro: 'Não foi possível excluir o usuário.' });
  }
};

// POST /api/login
exports.login = async (req, res) => {
  try {
    const { email, senha } = req.body;
    if (!email || !senha) {
      return res.status(400).json({ erro: 'Informe email e senha.' });
    }

    const [usuarios] = await db.execute(
      'SELECT id, nome, email, senha FROM usuario WHERE email = ?',
      [email]
    );

    if (usuarios.length === 0) {
      return res.status(401).json({ erro: 'Email ou senha inválidos.' });
    }

    const usuario = usuarios[0];
    // Compatibilidade com os registros de exemplo antigos em texto puro.
    const senhaValida = usuario.senha.startsWith('$2')
      ? await bcrypt.compare(String(senha), usuario.senha)
      : String(senha) === usuario.senha;

    if (!senhaValida) {
      return res.status(401).json({ erro: 'Email ou senha inválidos.' });
    }

    return res.status(200).json({
      mensagem: 'Login realizado com sucesso.',
      usuario: { id: usuario.id, nome: usuario.nome, email: usuario.email }
    });
  } catch (erro) {
    console.error('Erro no login:', erro);
    return res.status(500).json({ erro: 'Não foi possível realizar o login.' });
  }
};
