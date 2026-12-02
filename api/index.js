import app from '../backend/src/app.js';
import { env } from '../backend/src/config/env.js';
import { inicializarSupabase } from '../backend/src/config/supabase.js';
import { inicializarMongoDB } from '../backend/src/config/mongodb.js';

let promesaInicializacion = null;

async function asegurarInicializacion() {
  if (!promesaInicializacion) {
    promesaInicializacion = Promise.all([
      inicializarSupabase(),
      inicializarMongoDB()
    ])
      .then(([estadoPg, estadoMg]) => {
        const falloPg = env.tieneCredencialesSupabase() && !estadoPg.conectado;
        const falloMg = env.tieneCredencialesMongo() && !estadoMg.conectado;
        if (falloPg || falloMg) {
          promesaInicializacion = null;
        }
      })
      .catch((err) => {
        promesaInicializacion = null;
        throw err;
      });
  }

  return promesaInicializacion;
}

export default async function handler(req, res) {
  await asegurarInicializacion();
  return app(req, res);
}
