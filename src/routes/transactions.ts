import type { FastifyInstance } from 'fastify'
import { z } from 'zod'
import { randomUUID } from 'node:crypto'
import { knex } from '../database.js'
import { checkSessionIdExists } from '../middlewares/check-session-id-exists.js'

export async function transactionsRoutes(app: FastifyInstance) {
  app.post('/', async (request, reply) => {
    const createTransactionBodySchema = z.object({
      title: z.string().min(1),
      amount: z.number().positive(),
      type: z.enum(['credit', 'debit']),
    })

    const { title, amount, type } = createTransactionBodySchema.parse(request.body)

    let sessionId = request.cookies.sessionId // isso procura no cookie se já existe um sessionId, se existir, ele retorna o valor do sessionId, se não existir, ele retorna undefined

    if (!sessionId) {
      sessionId = randomUUID() // se não existir um sessionId, ele cria um novo sessionId e atribui o valor à variável sessionId
      reply.cookie('sessionId', sessionId, { // o reply salva a informação no cookie
        path: '/', // com o /, qualquer rota pode acessar o cookie
        maxAge: 60 * 60 * 24 * 7, // o cookie expira em 7 dias. ATENÇÃO: no @fastify/cookie o maxAge é em SEGUNDOS (não milissegundos)
        httpOnly: true, // impede que o JavaScript do navegador leia o cookie
        sameSite: 'lax',
      })
    }

    await knex('transactions').insert({
      id: randomUUID(),
      title,
      amount: type === 'credit'
        ? amount
        : amount * -1, // se for um crédito, o valor é positivo, se for um débito, o valor é negativo
      session_id: sessionId,
    })

    return reply.status(201).send()
  })

  app.get(
    '/',
    {
      preHandler: [checkSessionIdExists], // o preHandler é um hook do Fastify que é executado antes do handler da rota: se o sessionId não existir no cookie, retorna 401; caso contrário, segue para o handler.
    },
    async (request) => {
      const { sessionId } = request.cookies
      const transactions = await knex('transactions')
        .where('session_id', sessionId)
        .select('*')

      // no PostgreSQL, colunas decimal voltam como string: convertemos para número
      return {
        transactions: transactions.map((transaction) => ({
          ...transaction,
          amount: Number(transaction.amount),
        })),
      }
    },
  )

  app.get(
    '/summary',
    {
      preHandler: [checkSessionIdExists],
    },
    async (request) => {
      const { sessionId } = request.cookies
      const summary = await knex('transactions')
        .where({
          session_id: sessionId,
        })
        .sum('amount', { as: 'amount' })
        .first()

      // sem transações, o sum retorna null; no PostgreSQL, retorna string
      return {
        summary: {
          amount: Number(summary?.amount ?? 0),
        },
      }
    },
  )

  app.get(
    '/:id',
    {
      preHandler: [checkSessionIdExists],
    },
    async (request, reply) => {
      const getTransactionParamsSchema = z.object({
        id: z.uuid(),
      })

      const { sessionId } = request.cookies
      const { id } = getTransactionParamsSchema.parse(request.params)

      const transaction = await knex('transactions')
        .where({
          session_id: sessionId,
          id, // como o nome da chave é igual ao nome do valor, posso usar a sintaxe curta
        })
        .first()

      if (!transaction) {
        return reply.status(404).send({ error: 'Transaction not found' })
      }

      return {
        transaction: {
          ...transaction,
          amount: Number(transaction.amount),
        },
      }
    },
  )
}
