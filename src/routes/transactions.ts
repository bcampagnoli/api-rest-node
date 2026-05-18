import type { FastifyInstance } from 'fastify';
import { knex2 } from '../database.js';
import { z } from 'zod';
import { request } from 'https';
import crypto from 'node:crypto';
import { checkSessionIdExists } from '../middlewares/check-session-id-exists.js';
export async function transacrionsRoutes(app: FastifyInstance) {
    app.post('/', async(request, reply) => {
        const createTransactionBodySchema = z.object({
            title: z.string(),
            amount: z.number(),
            type: z.enum(['credit', 'debit']),
        });

        const { title, amount, type } = createTransactionBodySchema.parse(request.body)

        let sessionId = request.cookies.sessionId;// isso procura no cookie se já existe um sessionId, se existir, ele retorna o valor do sessionId, se não existir, ele retorna undefined

        if (!sessionId) {
            sessionId = crypto.randomUUID(); // se não existir um sessionId, ele cria um novo sessionId usando o crypto.randomUUID() e atribui o valor do sessionId a variável sessionId
            reply.cookie('sessionId', sessionId, { // o reply salva a informação no cookie
                path: '/', // com o /, qualquer rota pode aecssar o cookie
                maxAge: 1000 * 60 * 60 * 24 * 7, // o cookie expira em 7 dias. Posso usar o expires tb, mas preciso passar a data exata em que ele expira
            })
        }

        await knex2('transactions').insert({
            id: crypto.randomUUID(),
            title: 'Transação de teste',
            amount: type === 'credit' ? amount : amount * -1, // se for um crédito, o valor é positivo, se for um débito, o valor é negativo
            session_id: sessionId,
        }).returning('*'); // o returnin é necessário para retornar os dados da transação criada, caso contrário, o Knex não retorna nada, mesmo que a transação seja criada com sucesso.

        return reply.status(201).send();
    });

    app.get(
        '/', 
        {
            preHandler: [checkSessionIdExists],//o preHandler é um hook do Fastify que é executado antes do handler da rota, ou seja, antes de executar a função que retorna as transações, ele executa a função checkSessionIdExists, que verifica se o sessionId existe no cookie, se não existir, ele retorna um erro 401, caso contrário, ele permite que a função continue e retorne as transações.
        },
        async(request, reply) => {
            const { sessionId } = request.cookies;
            const transactions = await knex2('transactions')
            .where('session_id', sessionId)
            .select('*');

            return {
                transactions,
            }
        }
    );

    app.get('/:id', 
        {
            preHandler: [checkSessionIdExists],
        }, 
        async(request) => {
        const getTransactionParamsSchema = z.object({
            id: z.string().uuid(),
        });
        const { sessionId } = request.cookies;

        const { id } = getTransactionParamsSchema.parse(request.params);
        const transaction = await knex2('transactions')
        // .where({ id })
        // .andWhere({ session_id: sessionId }) // essa é uma possibilidade qdo tem 2 consições no where
        .where ({
            session_id: sessionId,
            id, // como o nome da chame é igual ao nome do valor, posso usar a sintaxe curta
        })
        .first();

        return {
            transaction,
        }
    })

    app.get('/summary',
        {
            preHandler: [checkSessionIdExists],
        },  
        async(request) => {
        const { sessionId } = request.cookies;
        const summary = await knex2('transactions').sum('amount', { as: 'amount' })
        .where ({
            session_id: sessionId,
        })
        .first();

        return {
            summary,
        }
    })
}