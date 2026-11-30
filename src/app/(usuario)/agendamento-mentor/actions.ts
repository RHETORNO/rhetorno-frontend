"use server";

import { refresh } from "next/cache";
import { getCurrentUser } from "@/lib/supabase/auth";
import { createClient } from "@/lib/supabase/server";
import { SERVICOS } from "./_lib/servicos";

// as funções do banco soltam esses códigos no raise exception
const mensagens: Record<string, string> = {
  horario_indisponivel: "Esse horário acabou de ser reservado. Escolha outro.",
  horario_inexistente: "Esse horário não existe mais. Escolha outro.",
  conflito_horario: "Você já tem outra mentoria nesse horário.",
  servico_invalido: "Esse mentor não oferece esse tipo de mentoria.",
  mentoria_inexistente: "Essa mentoria já foi cancelada.",
};

const traduzir = (mensagem: string, padrao: string) => {
  const chave = Object.keys(mensagens).find((codigo) => mensagem.includes(codigo));
  return chave ? mensagens[chave] : padrao;
};

export const agendarMentoria = async (
  idHorario: number,
  idServico: number,
): Promise<{ erro: string } | { link: string }> => {
  if (!Number.isInteger(idHorario) || !Number.isInteger(idServico)) {
    return { erro: "Dados inválidos." };
  }

  // o nome do serviço sai daqui do servidor, não confio no que vem do navegador
  const servico = SERVICOS.find((item) => item.id === idServico);
  if (!servico) return { erro: "Tipo de mentoria inválido." };

  await getCurrentUser();
  const supabase = await createClient();

  const { data, error } = await supabase
    .rpc("agendar_mentoria", { p_idhorario: idHorario, p_servico: idServico, p_tipo: servico.nome })
    .single();

  if (error || !data) {
    console.error("agendar_mentoria", error);
    return { erro: traduzir(error?.message ?? "", "Não foi possível agendar. Tente de novo.") };
  }

  refresh();
  return { link: data.link_chamada };
};

export const cancelarMentoria = async (id: number): Promise<{ erro: string } | undefined> => {
  if (!Number.isInteger(id)) return { erro: "Mentoria inválida." };

  await getCurrentUser();
  const supabase = await createClient();

  const { error } = await supabase.rpc("cancelar_mentoria", { p_id: id });

  if (error) {
    console.error("cancelar_mentoria", error);
    return { erro: traduzir(error.message, "Não foi possível cancelar. Tente de novo.") };
  }

  refresh();
};
