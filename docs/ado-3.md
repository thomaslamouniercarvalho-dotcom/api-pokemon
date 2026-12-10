# ADO 3 — Arquitetura, CRUD e validação

## Camadas

O roteador HTTP nativo localiza método e caminho e encaminha para controllers. Controllers validam parâmetros e corpos e formam as respostas. Models isolam SQL e conversão do banco para JSON. Validators e o tratador central de erros mantêm regras consistentes entre rotas.

## Segurança e erros

As consultas usam prepared statements. Cadastro guarda hash bcrypt, login cria sessão com token aleatório e o banco armazena somente o hash SHA-256 do token. Rotas de escrita da Pokédex exigem sessão e papel `admin`. Erros usam JSON, 400/401/403/404/405/409/500 e 405 inclui `Allow`.
