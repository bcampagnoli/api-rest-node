Aqui vamos entender o typescript

Primeiramente precisamos instalar o typescript através do comando:
- npm i -D typescript
- npx tsc --init (isso vai criar um tsconfig.json com várias configurações)
- No tsconfig, precisamos alterar o target

Para converter um typescript para javascript, digite:
- npx tsc [CAMINHO DO ARQUIVO]

Instalação do framework Fastfy
- npm i fastify

Após isso, instale o pacote abaixo para evitar erros ao converter o arquivo typescript para javascript:
- npm install -D @types/node

Converter o .ts para .js a cada alteração pode ser complicado. Por isso instale a dependência abaixo. ELe vai fazer a conversão automaticamente sem criar o arquivo .js(use isso apenas em desenvolvimento):
- npm install tsx -D

Configurar o EsLint, digite:
- npm i eslint -D(se eu quiser, posso instalar um padrão utilizado pela rocketseat (npm i eslint @rocketseat/eslint-config -D))
- instalar a extensão Eslint do VSCode

Instalando o Knex(ferramenta de banco de dados) e o SQLite3:
- npm install knex sqlite3

Pra começar a usar as migrations é necessário alterar uma config no package.json
- Na raíz do projeto, crie um arquivo chamado knexfile.ts 

Pra criar uma migration, é simular ao Laravel:
- npm run knex -- migrate:make create-transactions

Na migrate criada, adicionamos as instruções pra criar a tabela e pra deletar
Para executar a migration, use:
    - npm run knex -- migrate:latest

Pra desfazer a migration:
    - npm run knex -- migrate:rollback

Configurando variáveis de ambiente
- Crie um arquivo .env
- Instale uma extensão chamada dotenv
    - npm i dotenv
- No arquivo database, importe o dotenv. Após fazer isso, vc pode dar um console.log(process.env) para ver as váriaveis de ambiente utilizadas.
- IMPORTANTE!!!! O .env deve ser adicionado ao gitignore. Para contornar esse problema, crie o .env.example com as variáveis mas sem valores.

Configurando o Zod, que é uma biblioteca para validação de dados
- npm i zod

Trabalhando com Cookies instale a biblioteca:
- npm i @fastify/cookie
Feito isso, no arquivo server.js vc deve importar o módulo de cookies(import cookie from '@fastify/cookie'). Ele deve ser chamado antes das rotas, senão não funciuona

Para validar um cookie, ou seja, buscar apenas as transações daquela sessão, faça:
- const { sessionId } = request.cookies;
Depois vc pode criar validações para saber se o sessionId existe e adicionar no where das consultas

TRABALHANDO COM TESTES
- Testes unitários: TEsta uma unidade da sua aplicação. Por exemplo: Vc passa algum parâmetro e isso testa uma função que formata a data.
- Testes de integração: Testa a comunicação entre duas ou mais unidades. 
- Testes E2E(End to End): TEstes que simulam um usuário operando na aplicação
- Pirâmide de testes: Muitos testes unitários, alguns testes de integração e poucos testes E2E
- Para testes, vou usar o Vitest(www.vitest.dev)

Instalando o Vitest
- npm i vitest -D
Os arquivos de teste devem usar NOME_ARQUIVO.test.ts ou NOME_ARQUIVO.spec.ts
Para executar o teste, digite: npx vitest
Ou, podemos alterar o package.json adcionando "test": "vitest"

Para executar um teste, não podemos importar a chamada para subir o server por alguns motivos:
    - COnflito de porta;
    - Tempo para subir o server em cada teste;
    - Tempo para matar o server em cada teste;
    - Por isso criamos o arquivo app.ts e jogamos quase todo o conteúdo do server nele.
O correto é instalar o supertest:
- npm i supertest -D

Ao importar o supertest, se apresentar algum erro no código, vc precisa instalar separadamente como pacote de desenvolvimento o type/supertest
- npm i -D @types/supertest


