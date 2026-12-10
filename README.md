
1. Instale as dependências com `npm install`.
2. Copie `.env.example` para `.env` e informe a senha do seu usuário local do MySQL.
3. Execute `database/schema.sql` no MySQL Workbench para criar o banco e as tabelas.
4. Rode `npm run seed` para inserir os tipos e os 1.025 registros.
5. Rode `npm start` e acesse `http://localhost:3000` pelo Thunder Client.


### Usuário administrador

O cadastro cria um usuário com papel `customer`. As operações de escrita da Pokédex exigem papel `admin`. Cadastre-se pela rota `/api/auth/register` e, em um banco local de desenvolvimento, promova o seu próprio e-mail no Workbench:

```sql
USE pokemon_api;
UPDATE users SET role = 'admin' WHERE email = 'seu-email@example.com';
```

Faça login e configure o token Bearer na collection. O hash da senha é guardado com bcrypt; os tokens de sessão são aleatórios e somente o hash SHA-256 fica no banco.

## Banco de dados

O MER representa a ideia de tipos associados às espécies. O DER usa duas chaves estrangeiras em `pokemon`: uma para o tipo principal e outra opcional para o secundário. Cada tipo pode classificar várias espécies (1:N); o `LEFT JOIN` mantém Pokémon de tipo único na resposta.

![MER da Pokédex](docs/mer.svg)

![DER da Pokédex](docs/der.svg)

Os scripts estão em `database/schema.sql` e `database/seed.sql`. O segundo contém 18 tipos e exatamente 1.025 espécies, com números de 1 a 1.025.

## Arquitetura

O projeto usa MVC adaptado para uma API, sem camada de telas: `routes` escolhe o handler por método e URL; `controllers` valida entradas e define a resposta HTTP; `models` contém as consultas MySQL. `validators` concentra as regras de entrada e `utils` reúne leitura de JSON, respostas e tratamento de erros. Assim, a consulta com `JOIN` e os prepared statements ficam no model, separados das regras HTTP.

```text
src/
  config/       conexão MySQL
  controllers/  regras da requisição e respostas
  database/     scripts de seed e conferência
  models/       SQL e acesso aos dados
  routes/       tabela de rotas e roteador nativo
  utils/        JSON, autenticação, erros e senhas
  validators/   validações
```

O servidor usa o módulo `http` nativo do Node, sem Express ou ORM. O acesso a valores enviados pelo cliente usa prepared statements do `mysql2`.

## Endpoints

| Método | Rota | Descrição | Respostas |
| --- | --- | --- | --- |
| GET | `/api/pokemon` | Lista todas as espécies | 200, 400, 500 |
| GET | `/api/pokemon?type=fire` | Filtra pelo tipo; também aceita `name` e `hasMegaEvolution=true/false` | 200, 400, 500 |
| GET | `/api/pokemon/:id` | Busca pelo número da Pokédex | 200, 400, 404, 500 |
| POST | `/api/pokemon` | Cadastra uma espécie; requer Bearer de administrador | 201, 400, 401, 403, 409, 500 |
| PUT | `/api/pokemon/:id` | Atualiza nome, tipos e indicação de Mega Evolução; requer administrador | 200, 400, 401, 403, 404, 500 |
| DELETE | `/api/pokemon/:id` | Exclui uma espécie; requer administrador | 204, 400, 401, 403, 404, 500 |
| POST | `/api/auth/register` | Cadastra usuário | 201, 400, 409 |
| POST | `/api/auth/login` | Cria sessão e devolve token | 200, 400, 401 |
| POST | `/api/auth/logout` | Encerra sessão; requer Bearer | 204, 401 |
| GET | `/api/auth/me` | Devolve o usuário autenticado | 200, 401 |

Exemplo de consulta:

```http
GET /api/pokemon/6
```

```json
{
  "id": 6,
  "name": "Charizard",
  "types": ["fire", "flying"],
  "hasMegaEvolution": true
}
```

O JSON usa `types` porque alguns Pokémon têm dois tipos. Filtros inválidos retornam 400; rota inexistente retorna 404; método não permitido retorna 405 com `Allow`; falhas inesperadas retornam `{ "error": "Internal server error" }` sem detalhes internos.

## Teste dos dados

Depois do schema e do seed, rode `npm run test:seed`. O teste consulta o MySQL e confere total, IDs distintos, limites de 1 a 1.025 e preenchimento do tipo principal. Também é possível conferir manualmente:

```sql
SELECT COUNT(*) AS total, COUNT(DISTINCT id) AS ids_distintos,
       MIN(id) AS primeiro_id, MAX(id) AS ultimo_id
FROM pokemon;
```

Resultado esperado: `1025`, `1025`, `1`, `1025`.

## Collection do Thunder Client

Importe `docs/collection/pokemon-api.postman_collection.json` no Thunder Client. Ela usa `{{baseUrl}}` e `{{token}}`; após login, copie o token da resposta para a variável `token`. Faça as requisições de leitura livremente. As operações de escrita exigem que o usuário tenha papel `admin`. A sequência de teste remove Pecharunt para demonstrar o DELETE e recria o registro na última requisição; se a execução for interrompida antes da restauração, rode a última requisição ou execute `npm run seed` novamente.

O seed já ocupa todos os IDs nacionais. Por isso, `POST /api/pokemon` retorna 409 para IDs existentes depois da carga inicial; o exemplo de criação válida da collection serve para demonstrar o POST antes de aplicar o seed. Não rode os exemplos de PUT e DELETE no banco que deseja preservar: eles alteram/removem dados reais.

## Referências

- NODE.JS. HTTP. Disponível em: https://nodejs.org/api/http.html. Acesso em: 10 dez. 2026.
- MYSQL2. Documentation. Disponível em: https://sidorares.github.io/node-mysql2/docs. Acesso em: 10 dez. 2026.
- CRISTOBAL MITCHELL. The Complete Pokédex Dataset. Disponível em: https://github.com/cristobalmitchell/pokedex. Acesso em: 10 dez. 2026.
- POKÉAPI. PokéAPI. Disponível em: https://pokeapi.co/. Acesso em: 10 dez. 2026.

## Declaração de uso de IA

OPENAI. Codex (GPT-6). Ferramenta de inteligência artificial generativa. Data de uso: 10 dez. 2026. Finalidade: apoio na estrutura MVC, rotas, validação, SQL, seed, documentação da API e esclarecimento de duvidas. Arquivos impactados: projeto completo.
