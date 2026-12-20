import postgres from 'postgres';
import { createService } from '../../../server/service.ts';
// Each request closes its one connection. This protects the existing shared project
// from idle connections across many Edge isolates. Credentials remain server-only.
// CANVASLAB_DB_URL logs in as canvaslab_app, which can only use the "Khalifah Board" schema. There is
// deliberately no fallback to SUPABASE_DB_URL (postgres): without the secret the API stops instead.
Deno.serve(async (request: Request) => {
 const connection = Deno.env.get('CANVASLAB_DB_URL');
 if (!connection) return Response.json({error:'Database is not configured.'},{status:503});
 const sql = postgres(connection,{prepare:false,max:1,idle_timeout:1,connect_timeout:15,max_lifetime:30});
 try {return await createService(sql as any)(request)} finally {await sql.end({timeout:2})}
});
