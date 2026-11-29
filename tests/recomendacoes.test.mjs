import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { registerHooks } from "node:module";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { Client } from "pg";
import { renderToStaticMarkup } from "react-dom/server";
import ts from "typescript";

// O executor nativo do Node precisa resolver o alias do Next e compilar o JSX.
const raiz = new URL("../", import.meta.url);
registerHooks({
  resolve(nome, contexto, proximo) {
    if (nome.startsWith("@/")) {
      const extensao = nome.startsWith("@/components/") ? ".tsx" : ".ts";
      return { url: new URL(nome.slice(2) + extensao, raiz).href, shortCircuit: true };
    }
    return proximo(nome, contexto);
  },
  load(url, contexto, proximo) {
    if (!url.startsWith(raiz.href) || !/\.tsx?$/.test(url)) return proximo(url, contexto);
    const source = ts.transpileModule(readFileSync(fileURLToPath(url), "utf8"), {
      compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX,
        target: ts.ScriptTarget.ES2022, esModuleInterop: true },
    }).outputText;
    return { format: "commonjs", source, shortCircuit: true };
  },
});

test("recomendações de eventos", async (t) => {
  const db = new Client({ connectionString: process.env.DATABASE_URL });
  await db.connect();
  t.after(async () => {
    try { await db.query("ROLLBACK"); } finally { await db.end(); }
  });
  // O serviço e os dados de teste compartilham uma única sessão temporária.
  globalThis.aadPool = db;
  const { listarRecomendacoes } = await import("@/services/recomendacoes");
  const { lerDadosEvento } = await import("@/lib/api-eventos");
  const { criarEvento } = await import("@/services/eventos");
  const { default: modulo } = await import("@/components/eventos/Recomendacoes");
  const renderizar = async (usuarioId) => renderToStaticMarkup(
    await modulo.default({ usuarioId, idsEventosFavoritos: [], somenteVisualizacao: true })
  );
  await db.query("BEGIN");
  await db.query("SET LOCAL TIME ZONE 'America/Sao_Paulo'");
  const schema = readFileSync(new URL("database/schema.sql", raiz), "utf8");
  // Usa as restrições reais. Executa apenas as criações, em tabelas temporárias.
  await db.query(schema.slice(schema.indexOf("CREATE TABLE usuario ("))
    .replaceAll("CREATE TABLE ", "CREATE TEMP TABLE "));
  await db.query(`
    INSERT INTO usuario (nome, email, senha_hash)
      SELECT 'Pessoa ' || n, n || '@example.test', 'teste' FROM generate_series(1, 20) n;
    INSERT INTO interesse (nome) VALUES ('Arte'), ('Cinema');
    INSERT INTO usuario_interesse VALUES (1,1), (1,2);
    INSERT INTO amizade (solicitante_id, destinatario_id, status)
      VALUES (1,2,'aceita'), (3,1,'aceita'), (1,4,'aceita'), (5,1,'aceita'), (1,6,'pendente');
    INSERT INTO evento (titulo, descricao, local, categoria, imagem_capa, capacidade_maxima,
                        organizador_id, status, data_hora_inicio, data_hora_fim)
      SELECT 'Evento ' || n, 'Descrição', 'Campus', 'Oficina', '/capa.jpg', 50, 20,
             'aprovado', now() + n * interval '1 day', now() + (n+1) * interval '1 day'
        FROM generate_series(1,16) n;
    INSERT INTO evento_interesse VALUES (1,1),(1,2),(2,1),(3,1),(4,1),(5,1),
                                        (12,1),(13,1),(14,1),(15,1),(16,1);
    UPDATE evento SET status = 'cancelado' WHERE id = 12;
    UPDATE evento SET status = 'pendente' WHERE id = 13;
    UPDATE evento SET status = 'rejeitado' WHERE id = 14;
    UPDATE evento SET data_hora_inicio = now()-interval '1 day', data_hora_fim = now() WHERE id = 15;
    INSERT INTO inscricao (evento_id, usuario_id) VALUES
      (1,2),(1,3),(1,4), (2,2),(2,3),(2,4),(2,5),
      (3,2), (4,2),(4,3), (6,2),(6,3),(6,4),
      (7,2),(7,3), (8,2), (9,7),(9,8),(9,9),(9,10),(9,11), (16,1),
      (7,6);
    INSERT INTO inscricao (evento_id,usuario_id,status) VALUES (7,4,'cancelada');
  `);

  const ids = (resultado) => resultado.eventos.map((evento) => evento.id);
  await t.test("valida a seleção de temas enviada pelo formulário", async () => {
    for (const [selecao, aceita] of [
      [["1"], true], [["1","2"], true], [["1","2","3"], true],
      [[], false], [["1","1"], false], [["1","2","3","4"], false],
      [["0"], false], [["0x1"], false], [["1e0"], false],
    ]) {
      const form = new FormData();
      for (const id of selecao) form.append("interesses", id);
      // os demais campos ficam vazios para testar a validacao antes da gravacao
      const resultado = await criarEvento(lerDadosEvento(form), 1);
      assert.equal(resultado.tipo, "invalido");
      assert.equal(resultado.campos.some(c => c.campo === "interesses"), !aceita);
    }
  });
  await t.test("desempata pela adesão dos seguidores de cada tema", async () => {
    await db.query("SAVEPOINT confianca");
    try {
      await db.query(`
        INSERT INTO usuario_interesse SELECT n, 1 FROM generate_series(2,20) n;
        INSERT INTO usuario_interesse SELECT n, 2 FROM generate_series(6,13) n;
        INSERT INTO evento_interesse VALUES (5,2);
        INSERT INTO inscricao (evento_id, usuario_id) VALUES (5,6);
        INSERT INTO inscricao (evento_id, usuario_id, status) VALUES (5,7,'cancelada');
      `);
      const ordem = async () => ids(await listarRecomendacoes(1));
      // com nove seguidores, a taxa do segundo tema ainda nao participa
      assert.deepEqual(await ordem(), [2,1,6,4,3,5]);
      await db.query("INSERT INTO usuario_interesse VALUES (14,2)");
      // 1/10 empata com 2/20; a popularidade favorece o evento 4
      assert.deepEqual(await ordem(), [2,1,6,4,5,3]);
      await db.query("UPDATE inscricao SET status = 'confirmada' WHERE evento_id = 5 AND usuario_id = 7");
      // 2/10 supera 2/20, preservando a prioridade dos eventos com sinal social
      assert.deepEqual(await ordem(), [2,1,6,5,4,3]);
      await db.query("UPDATE usuario SET status = 'desativado' WHERE id = 14");
      // ao cair para nove seguidores ativos, o segundo tema perde peso
      assert.deepEqual(await ordem(), [2,1,6,4,5,3]);
    } finally {
      await db.query("ROLLBACK TO SAVEPOINT confianca");
    }
  });
  await t.test("usa o horário do evento mesmo com o banco em UTC", async () => {
    await db.query("SAVEPOINT horario");
    try {
      await db.query("SET LOCAL TIME ZONE 'UTC'");
      await db.query(`UPDATE evento
        SET data_hora_inicio = (now() AT TIME ZONE 'America/Sao_Paulo') - interval '1 hour',
            data_hora_fim = (now() AT TIME ZONE 'America/Sao_Paulo') + interval '10 minutes'
        WHERE id = 5`);
      assert.ok(ids(await listarRecomendacoes(1)).includes(5));
    } finally {
      await db.query("ROLLBACK TO SAVEPOINT horario");
    }
  });
  await t.test("combina os sinais, aplica exclusões e desempata por popularidade e data", async () => {
    const resultado = await listarRecomendacoes(1);
    assert.equal(resultado.tipo, "recomendados");
    assert.deepEqual(ids(resultado), [2,1,6,4,3,5]);
    // Igualar a popularidade de 3 e 4: com menos de três amigos, vence a data.
    await db.query("INSERT INTO inscricao (evento_id,usuario_id) VALUES (3,9)");
    assert.deepEqual(ids(await listarRecomendacoes(1)), [2,1,6,3,4,5]);
  });

  await t.test("expõe apenas campos públicos e temas, inclusive no card social", async () => {
    const { eventos } = await listarRecomendacoes(1);
    const campos = ["id","titulo","descricao","local","categoria","imagemCapa","nomeOrganizador",
      "organizadorId","dataHoraInicio","dataHoraFim","temas"].sort();
    for (const evento of eventos) assert.deepEqual(Object.keys(evento).sort(), campos);
    assert.deepEqual(eventos.find(e => e.id === 6).temas, []);
    assert.equal(eventos[0].categoria, "Oficina");
    const html = await renderizar(1);
    assert.match(html, /Recomendados para você/);
    assert.match(html, /Você segue Arte/);
    assert.match(html, /href="\/eventos\/6"/);
    assert.doesNotMatch(html, /amig|origem social|Pessoa [2-6]\b/i);
  });

  await t.test("atualiza as sugestões após mudar temas, amizades e inscrições", async () => {
    await db.query("DELETE FROM usuario_interesse WHERE usuario_id = 1");
    assert.deepEqual(ids(await listarRecomendacoes(1)), [2,1,6]);
    await db.query("UPDATE amizade SET status = 'pendente' WHERE solicitante_id = 3");
    assert.deepEqual(ids(await listarRecomendacoes(1)), [2]);
    await db.query("UPDATE inscricao SET status = 'cancelada' WHERE usuario_id = 5 AND evento_id = 2");
    const alternativa = await listarRecomendacoes(1);
    assert.equal(alternativa.tipo, "proximos");
    assert.deepEqual(ids(alternativa), [1,2,3,4,5,6,7,8,9,10,11]);
    assert.match(await renderizar(1), /Próximos eventos/);
    await db.query("UPDATE evento SET status = 'cancelado'");
    assert.deepEqual(await listarRecomendacoes(1), { tipo: "proximos", eventos: [] });
    assert.match(await renderizar(1), /Nenhum evento disponível/);
  });
});
