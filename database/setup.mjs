// Cria o banco (se não existir), as tabelas e os dados de teste.
// Uso: npm run db:setup
import { readFile } from "node:fs/promises";
import pg from "pg";

const url = new URL(process.env.DATABASE_URL);
const nomeBanco = url.pathname.slice(1);

// 1. Cria o banco, se ainda não existir (conectando no banco padrão "postgres")
const urlPadrao = new URL(url);
const admin = new pg.Client({ connectionString: urlPadrao.toString() });
await admin.connect();
const existe = await admin.query("SELECT 1 FROM pg_database WHERE datname = $1", [nomeBanco]);
if (existe.rowCount === 0) {
    await admin.query(`CREATE DATABASE "${nomeBanco}"`);
    console.log(`Banco "${nomeBanco}" criado`);
}
await admin.end();

// 2. Cria as tabelas e insere os dados de teste
const db = new pg.Client({ connectionString: url.toString() });
await db.connect();
for (const arquivo of ["schema.sql", "seed.sql"]) {
    const sql = await readFile(new URL(arquivo, import.meta.url), "utf8");
    await db.query(sql);
    console.log(`${arquivo} executado`);
}
console.log("Contas de teste (senha Senha1234):");
console.log("  Admin: admin@aad.test");
console.log("  Organizadores: organizador@aad.test, professora@aad.test, empresajr@aad.test");
console.log("  Comuns: aluno@aad.test, maria@aad.test, joao@aad.test");
await db.end();
