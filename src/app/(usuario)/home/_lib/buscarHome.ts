import { createClient } from "@/lib/supabase/server";

type Supabase = Awaited<ReturnType<typeof createClient>>;

export type AnaliseResumo = {
  id: number;
  cargoAlvo: string | null;
  pontuacao: number | null;
  pontosMelhoria: string[];
};

export type Compromisso = {
  id: number;
  aguardandoPagamento: boolean;
  tipo: string | null;
  inicio: string;
  fim: string;
  linkChamada: string | null;
  mentorNome: string | null;
  mentorCargo: string | null;
};

export type VagaRecomendada = {
  id: number;
  titulo: string;
  local: string;
  compatibilidade: number;
  salva: boolean;
};

export type DadosHome = {
  analise: AnaliseResumo | null;
  compromisso: Compromisso | null;
  vagas: VagaRecomendada[];
};

// a análise não tem o idperfil, quem tem é o currículo.
// por isso o !inner: ele vira um INNER JOIN e o filtro no curriculo filtra a análise junto
async function buscarUltimaAnalise(
  supabase: Supabase,
  idPerfil: string,
): Promise<AnaliseResumo | null> {
  const { data, error } = await supabase
    .from("analise_curriculo")
    .select("id, cargo_alvo, pontuacao_geral, pontos_melhoria, curriculo!inner(idperfil)")
    .eq("curriculo.idperfil", idPerfil)
    .eq("status", "concluida")
    .order("criada_em", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) throw new Error(error.message);
  if (!data) return null;

  return {
    id: data.id,
    cargoAlvo: data.cargo_alvo,
    pontuacao: data.pontuacao_geral,
    pontosMelhoria: data.pontos_melhoria ?? [],
  };
}

type LinhaMentoria = {
  id: number;
  status: string;
  tipo: string | null;
  link_chamada: string | null;
  horario_disponivel: { inicio: string; fim: string };
  mentor: {
    idperfil: string;
    cargo_atual: string | null;
  } | null;
};

// o nome vem da view perfil_publico, a tabela perfil tem cpf e telefone e não dá pra abrir pra todo mundo
async function buscarNomeMentor(supabase: Supabase, idPerfilMentor: string | undefined) {
  if (!idPerfilMentor) return null;

  const { data } = await supabase
    .from("perfil_publico")
    .select("nome_completo")
    .eq("id", idPerfilMentor)
    .maybeSingle();

  return data?.nome_completo ?? null;
}

async function buscarProximoCompromisso(
  supabase: Supabase,
  idPerfil: string,
): Promise<Compromisso | null> {
  // filtro pelo fim e não pelo inicio, assim se a chamada já começou ela continua aparecendo
  const { data, error } = await supabase
    .from("mentoria")
    .select(
      "id, status, tipo, link_chamada, horario_disponivel!inner(inicio, fim), mentor(idperfil, cargo_atual)",
    )
    .eq("idperfil", idPerfil)
    // a que ainda tá esperando pagamento também aparece, igual na Agenda
    .in("status", ["confirmada", "aguardando_pagamento"])
    .gte("horario_disponivel.fim", new Date().toISOString());

  if (error) throw new Error(error.message);

  const linhas = (data ?? []) as unknown as LinhaMentoria[];
  if (linhas.length === 0) return null;

  // ordenar pela coluna da tabela relacionada no supabase é chato, como são poucas eu ordeno aqui
  const [proxima] = linhas.sort((a, b) =>
    a.horario_disponivel.inicio.localeCompare(b.horario_disponivel.inicio),
  );

  return {
    id: proxima.id,
    aguardandoPagamento: proxima.status === "aguardando_pagamento",
    tipo: proxima.tipo,
    inicio: proxima.horario_disponivel.inicio,
    fim: proxima.horario_disponivel.fim,
    linkChamada: proxima.link_chamada,
    mentorNome: await buscarNomeMentor(supabase, proxima.mentor?.idperfil),
    mentorCargo: proxima.mentor?.cargo_atual ?? null,
  };
}

type LinhaCompatibilidade = {
  porcentual: number;
  vagas: {
    id: number;
    titulo: string;
    cidade: string;
    uf: string;
    modalidade: string | null;
    empresas: { nome: string } | null;
  };
};

// fica tipo "Nuvio Tecnologia, São Paulo, SP (híbrido)"
function montarLocal(vaga: LinhaCompatibilidade["vagas"]) {
  const local = [vaga.empresas?.nome, vaga.cidade, vaga.uf].filter(Boolean).join(", ");
  return vaga.modalidade ? `${local} (${vaga.modalidade})` : local;
}

async function buscarVagasRecomendadas(
  supabase: Supabase,
  idPerfil: string,
  idAnalise: number,
): Promise<VagaRecomendada[]> {
  // pego só a compatibilidade da análise da pessoa, senão vinha porcentagem do currículo de outro usuário
  const { data, error } = await supabase
    .from("compatibilidade_vagas")
    .select("porcentual, vagas!inner(id, titulo, cidade, uf, modalidade, empresas(nome))")
    .eq("idanalise_curriculo", idAnalise)
    .eq("vagas.ativa", true)
    .not("porcentual", "is", null)
    .order("porcentual", { ascending: false })
    .limit(3);

  if (error) throw new Error(error.message);

  const linhas = (data ?? []) as unknown as LinhaCompatibilidade[];
  if (linhas.length === 0) return [];

  const ids = linhas.map((linha) => linha.vagas.id);

  const { data: salvas } = await supabase
    .from("vaga_interacao")
    .select("idvagas")
    .eq("idperfil", idPerfil)
    .eq("status", "salva")
    .in("idvagas", ids);

  const idsSalvos = new Set((salvas ?? []).map((item) => item.idvagas));

  return linhas.map((linha) => ({
    id: linha.vagas.id,
    titulo: linha.vagas.titulo,
    local: montarLocal(linha.vagas),
    compatibilidade: Math.round(linha.porcentual),
    salva: idsSalvos.has(linha.vagas.id),
  }));
}

export async function buscarHome(idPerfil: string): Promise<DadosHome> {
  const supabase = await createClient();

  // análise e compromisso não dependem um do outro, então vão juntos
  const [analise, compromisso] = await Promise.all([
    buscarUltimaAnalise(supabase, idPerfil),
    buscarProximoCompromisso(supabase, idPerfil),
  ]);

  // as vagas precisam do id da análise, por isso vem depois
  const vagas = analise
    ? await buscarVagasRecomendadas(supabase, idPerfil, analise.id)
    : [];

  return { analise, compromisso, vagas };
}
