const db = require('../db');

function validarId(id) {
  return Number.isInteger(Number(id)) && Number(id) > 0;
}

const camposObrigatorios = [
  'usuarioId', 'sistema', 'tipo', 'finalidade', 'tecnologia', 'nivelRisco'
];

function validarDados(dados) {
  return camposObrigatorios.every(campo =>
    dados[campo] !== undefined && dados[campo] !== null && dados[campo] !== ''
  );
}

// POST /api/usoia
exports.cadastrar = async (req, res) => {
  try {
    const {
      usuarioId, sistema, tipo, finalidade, tecnologia,
      nivelRisco, revisaoHumana = true
    } = req.body;

    if (!validarDados(req.body)) {
      return res.status(400).json({ erro: 'Preencha todos os campos obrigatórios.' });
    }
    if (!['Empresa', 'Escola', 'Outros'].includes(tipo)) {
      return res.status(400).json({ erro: 'Tipo deve ser Empresa, Escola ou Outros.' });
    }
    if (!['Baixo', 'Medio', 'Alto'].includes(nivelRisco)) {
      return res.status(400).json({ erro: 'Nível de risco deve ser Baixo, Medio ou Alto.' });
    }

    const [resultado] = await db.execute(
      `INSERT INTO usoia
       (usuarioId, sistema, tipo, finalidade, tecnologia, nivelRisco, revisaoHumana)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [usuarioId, sistema, tipo, finalidade, tecnologia, nivelRisco, Boolean(revisaoHumana)]
    );

    return res.status(201).json({
      mensagem: 'Uso de IA cadastrado com sucesso.',
      id: resultado.insertId
    });
  } catch (erro) {
    console.error('Erro ao cadastrar uso de IA:', erro);
    if (erro.code === 'ER_NO_REFERENCED_ROW_2') {
      return res.status(400).json({ erro: 'O usuarioId informado não existe.' });
    }
    return res.status(500).json({ erro: 'Não foi possível cadastrar o uso de IA.' });
  }
};

// GET /api/usoia
exports.listar = async (req, res) => {
  try {
    const [registros] = await db.execute(
      `SELECT u.id, u.usuarioId, usuario.nome AS nomeUsuario, u.sistema,
              u.tipo, u.finalidade, u.tecnologia, u.nivelRisco, u.revisaoHumana
       FROM usoia u
       INNER JOIN usuario ON usuario.id = u.usuarioId
       ORDER BY u.id`
    );
    return res.status(200).json(registros);
  } catch (erro) {
    console.error('Erro ao listar usos de IA:', erro);
    return res.status(500).json({ erro: 'Não foi possível listar os usos de IA.' });
  }
};

// GET /api/usoia/resumo/risco
exports.resumoRiscos = async (req, res) => {
  try {
    const [resultado] = await db.execute(
      `SELECT nivelRisco, COUNT(*) AS total
       FROM usoia
       GROUP BY nivelRisco`
    );

    const resumo = { Alto: 0, Medio: 0, Baixo: 0 };
    resultado.forEach(item => {
      resumo[item.nivelRisco] = Number(item.total);
    });

    return res.status(200).json({
      totalGeral: resumo.Alto + resumo.Medio + resumo.Baixo,
      riscos: resumo
    });
  } catch (erro) {
    console.error('Erro ao gerar resumo:', erro);
    return res.status(500).json({ erro: 'Não foi possível gerar o resumo dos riscos.' });
  }
};

// GET /api/usoia/:id
exports.buscarPorId = async (req, res) => {
  try {
    if (!validarId(req.params.id)) {
      return res.status(400).json({ erro: 'ID inválido.' });
    }
    const [registros] = await db.execute(
      'SELECT * FROM usoia WHERE id = ?',
      [req.params.id]
    );
    if (registros.length === 0) {
      return res.status(404).json({ erro: 'Uso de IA não encontrado.' });
    }
    return res.status(200).json(registros[0]);
  } catch (erro) {
    console.error('Erro ao buscar uso de IA:', erro);
    return res.status(500).json({ erro: 'Não foi possível buscar o uso de IA.' });
  }
};

// PUT /api/usoia/:id
exports.atualizar = async (req, res) => {
  try {
    if (!validarId(req.params.id)) {
      return res.status(400).json({ erro: 'ID inválido.' });
    }
    const {
      usuarioId, sistema, tipo, finalidade, tecnologia,
      nivelRisco, revisaoHumana
    } = req.body;

    if (!validarDados(req.body)) {
      return res.status(400).json({ erro: 'Preencha todos os campos obrigatórios.' });
    }
    if (!['Empresa', 'Escola', 'Outros'].includes(tipo)) {
      return res.status(400).json({ erro: 'Tipo inválido.' });
    }
    if (!['Baixo', 'Medio', 'Alto'].includes(nivelRisco)) {
      return res.status(400).json({ erro: 'Nível de risco inválido.' });
    }

    const [resultado] = await db.execute(
      `UPDATE usoia
       SET usuarioId = ?, sistema = ?, tipo = ?, finalidade = ?,
           tecnologia = ?, nivelRisco = ?, revisaoHumana = ?
       WHERE id = ?`,
      [usuarioId, sistema, tipo, finalidade, tecnologia, nivelRisco,
       Boolean(revisaoHumana), req.params.id]
    );

    if (resultado.affectedRows === 0) {
      return res.status(404).json({ erro: 'Uso de IA não encontrado.' });
    }
    return res.status(200).json({ mensagem: 'Uso de IA atualizado com sucesso.' });
  } catch (erro) {
    console.error('Erro ao atualizar uso de IA:', erro);
    if (erro.code === 'ER_NO_REFERENCED_ROW_2') {
      return res.status(400).json({ erro: 'O usuarioId informado não existe.' });
    }
    return res.status(500).json({ erro: 'Não foi possível atualizar o uso de IA.' });
  }
};

// DELETE /api/usoia/:id
exports.excluir = async (req, res) => {
  try {
    if (!validarId(req.params.id)) {
      return res.status(400).json({ erro: 'ID inválido.' });
    }
    const [resultado] = await db.execute(
      'DELETE FROM usoia WHERE id = ?',
      [req.params.id]
    );
    if (resultado.affectedRows === 0) {
      return res.status(404).json({ erro: 'Uso de IA não encontrado.' });
    }
    return res.status(200).json({ mensagem: 'Uso de IA excluído com sucesso.' });
  } catch (erro) {
    console.error('Erro ao excluir uso de IA:', erro);
    return res.status(500).json({ erro: 'Não foi possível excluir o uso de IA.' });
  }
};
