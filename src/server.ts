import { env } from './env/index.js'
import { app } from './app.js'

app
  .listen({
    host: '0.0.0.0', // necessário para aceitar conexões externas (ex.: deploy em container/cloud)
    port: env.PORT,
  })
  .then(() => {
    console.log(`Server is running on http://localhost:${env.PORT}`)
  })
  .catch((error) => {
    console.error(error)
    process.exit(1)
  })
