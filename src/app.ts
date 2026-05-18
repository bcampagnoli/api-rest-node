import fastify from 'fastify';
import cookies from '@fastify/cookie'
import { transacrionsRoutes } from './routes/transactions.js';

export const app = fastify();

app.register(cookies);

app.register(transacrionsRoutes, {
    prefix: 'transactions',
});