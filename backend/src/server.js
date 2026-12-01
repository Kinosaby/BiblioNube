import app from './app.js';
import { env } from './config/env.js';
import { inicializarSupabase } from './config/supabase.js';
import { inicializarMongoDB, cerrarMongoDB } from './config/mongodb.js';

async function iniciarServidor() {
  const [estadoPostgres, estadoMongo] = await Promise.all([
    inicializarSupabase(),
    inicializarMongoDB()
  ]);

  const servidor = app.listen(env.PORT, () => {
    console.log('======================================================================');
    console.log(`  BIBLIONUBE API REST - Escuchando en http://localhost:${env.PORT}`);
    console.log('----------------------------------------------------------------------');
    console.log(`  [PostgreSQL / Supabase]: ${estadoPostgres.estado.toUpperCase()} - ${estadoPostgres.mensaje}`);
    console.log(`  [MongoDB Atlas]        : ${estadoMongo.estado.toUpperCase()} - ${estadoMongo.mensaje}`);
    console.log('======================================================================');
  });

  const apagar = async () => {
    await cerrarMongoDB();
    servidor.close(() => process.exit(0));
  };

  process.on('SIGINT', apagar);
  process.on('SIGTERM', apagar);
}

iniciarServidor().catch((err) => {
  console.error('[BiblioNube] Error fatal al iniciar el servidor:', err);
  process.exit(1);
});
