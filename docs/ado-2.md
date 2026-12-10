# ADO 2 — Modelagem e banco

## Tema

Pokédex da API Pokémon, com espécies nacionais e seus tipos. Cada espécie possui um tipo principal e pode ter um tipo secundário; um tipo pode ser usado por muitas espécies.

## Modelo e dados

O MER e o DER estão em `mer.svg` e `der.svg`. `database/schema.sql` cria `types`, `pokemon`, `users` e `sessions`. As duas FKs de tipo em `pokemon` representam duas relações 1:N, e a listagem usa `JOIN` para devolver os nomes dos tipos.

O `database/seed.sql` insere os 18 tipos e as espécies 1–1.025. O acesso é feito por `mysql2` e as credenciais vêm do `.env`.
