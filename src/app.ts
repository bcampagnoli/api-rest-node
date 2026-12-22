import fastify from 'fastify'
import cookies from '@fastify/cookie'
import { ZodError, z } from 'zod'
import { transactionsRoutes } from './routes/transactions.js'

export const app = fastify()

app.register(cookies)

app.register(transactionsRoutes, {
  prefix: 'transactions',
})

// Erros de validação do Zod viram 400 (Bad Request) em vez de 500 (Internal Server Error)
app.setErrorHandler((error, _request, reply) => {
  if (error instanceof ZodError) {
    return reply.status(400).send({
      error: 'Validation error',
      issues: z.treeifyError(error),
    })
  }

  console.error(error)
  return reply.status(500).send({ error: 'Internal server error' })
})
