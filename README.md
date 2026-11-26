# Backend Usos de IA

API REST para cadastro de usuários e registros de uso de inteligência artificial.

## 1. Requisitos

- Node.js instalado
- MySQL Server instalado e em execução
- VS Code
- Insomnia (opcional, para testar as rotas)

## 2. Instalação

Abra a pasta `backend_usos_ia` no VS Code e execute no terminal:

```bash
npm install
```

Crie um arquivo `.env` na raiz, copiando o conteúdo de `.env.example`. Ajuste usuário e senha do MySQL conforme sua instalação.

## 3. Criar o banco de dados

Abra o MySQL Workbench (ou outro cliente MySQL), execute todo o conteúdo de:

`db/script.sql`

Atenção: o script começa com `DROP DATABASE IF EXISTS usos_ia`; isso apaga e recria o banco `usos_ia`. Não execute em um banco que contenha dados importantes.

Os usuários de exemplo usam `senha123`. Essa compatibilidade existe apenas para facilitar os testes da aula. Usuários cadastrados pela API têm a senha protegida com bcrypt.

## 4. Iniciar o servidor

```bash
npm run dev
```

Ou:

```bash
npm start
```

A API ficará disponível em `http://localhost:3000`.

## 5. Rotas da API

Todas as rotas usam o prefixo `http://localhost:3000/api`.

### Usuários — RF001

| Método | Rota | Função |
|---|---|---|
| POST | `/usuarios` | Cadastrar usuário |
| GET | `/usuarios` | Listar usuários |
| GET | `/usuarios/1` | Buscar usuário por ID |
| PUT | `/usuarios/1` | Atualizar usuário |
| DELETE | `/usuarios/1` | Excluir usuário |

Exemplo de cadastro (JSON):

```json
{
  "nome": "Ana Souza",
  "email": "ana@email.com",
  "senha": "senha123"
}
```

Exemplo de atualização:

```json
{
  "nome": "Ana Souza Atualizada",
  "email": "ana.atualizada@email.com",
  "senha": "novaSenha123"
}
```

Para manter a senha atual, omita o campo `senha`.

### Login — RF002

| Método | Rota | Função |
|---|---|---|
| POST | `/login` | Autenticar usuário |

Corpo JSON:

```json
{
  "email": "maria.oliveira@email.com",
  "senha": "senha123"
}
```

O login retorna os dados públicos do usuário, sem retornar a senha.

### Uso de IA — RF003

| Método | Rota | Função |
|---|---|---|
| POST | `/usoia` | Cadastrar uso de IA |
| GET | `/usoia` | Listar todos os usos |
| GET | `/usoia/1` | Buscar uso por ID |
| PUT | `/usoia/1` | Atualizar uso |
| DELETE | `/usoia/1` | Excluir uso |

Exemplo de cadastro/atualização (JSON):

```json
{
  "usuarioId": 1,
  "sistema": "Assistente de atendimento",
  "tipo": "Empresa",
  "finalidade": "Responder dúvidas de clientes",
  "tecnologia": "IA generativa",
  "nivelRisco": "Baixo",
  "revisaoHumana": true
}
```

Valores aceitos:
- `tipo`: `Empresa`, `Escola` ou `Outros`
- `nivelRisco`: `Baixo`, `Medio` ou `Alto`
- `revisaoHumana`: `true` ou `false`

### Resumo de riscos — RF004

| Método | Rota | Função |
|---|---|---|
| GET | `/usoia/resumo/risco` | Contar registros por nível de risco |

Exemplo de resposta:

```json
{
  "totalGeral": 5,
  "riscos": {
    "Alto": 0,
    "Medio": 2,
    "Baixo": 3
  }
}
```

Os níveis sem registros também aparecem com total zero.

## 6. Testando no Insomnia

1. Crie uma requisição e selecione o método HTTP indicado na tabela.
2. Informe a URL da rota.
3. Para POST e PUT, abra **Body > JSON** e cole o exemplo correspondente.
4. Envie a requisição e confira a resposta.

## 7. Observações

- O campo `usuarioId` de `usoia` é uma chave estrangeira para `usuario.id`.
- Não é possível excluir um usuário que ainda tenha registros em `usoia`. Exclua primeiro os registros relacionados.
- As senhas criadas pela API são armazenadas com hash bcrypt. O login também aceita os usuários de exemplo em texto puro somente para facilitar a atividade escolar. Em um sistema real, remova essa compatibilidade e migre os registros para hashes.
- O projeto é uma base didática. Para produção, implemente HTTPS, autenticação com sessão/token, validação mais rigorosa e políticas de segurança adicionais.
"# sesi_pbe1_node_mariadb_uso_ia_2026" 
