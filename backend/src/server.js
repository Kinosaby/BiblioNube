import app from './app.js';
import { env } from './config/env.js';
import { inicializarSupabase } from './config/supabase.js';
import { inicializarMongoDB } from './config/mongodb.js';

async function iniciarServidor() {
  const [estadoPostgres, estadoMongo] = await Promise.all([
    inicializarSupabase(),
    inicializarMongoDB()
  ]);

  app.listen(env.PORT, () => {
    console.log('======================================================================');
    console.log(`  BIBLIONUBE API REST - Escuchando en http://localhost:${env.PORT}`);
    console.log('----------------------------------------------------------------------');
    console.log(`  [PostgreSQL / Supabase]: ${estadoPostgres.estado.toUpperCase()} - ${estadoPostgres.mensaje}`);
    console.log(`  [MongoDB Atlas]        : ${estadoMongo.estado.toUpperCase()} - ${estadoMongo.mensaje}`);
    console.log('======================================================================');
  });
}

iniciarServidor();
