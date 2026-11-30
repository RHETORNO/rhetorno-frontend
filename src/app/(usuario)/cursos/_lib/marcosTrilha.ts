import { createClient } from "@/lib/supabase/server";
import type { Habilidade } from "./tipos";

// cada lacuna vira um marco da trilha 3D, e o estado sai das inscrições da pessoa
export type EstadoMarco = "concluida" | "em_curso" | "falta";

export type Marco = {
  id: number;
  nome: string;
  estado: EstadoMarco;
  // texto no lugar do estado (o caminho de quem ainda não analisou o currículo usa)
  dica?: string;
};

type LinhaInscricao = {
  status: "inscrito" | "concluido";
  curso: { desenvolve: { idhabilidade: number }[] } | null;
};

const ordem: Record<EstadoMarco, number> = { concluida: 0, em_curso: 1, falta: 2 };

export const montarMarcos = async (idPerfil: string, habilidades: Habilidade[]): Promise<Marco[]> => {
  if (habilidades.length === 0) return [];

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("inscricao_curso")
    .select("status, curso!inner(desenvolve(idhabilidade))")
    .eq("idperfil", idPerfil)
    .in("status", ["inscrito", "concluido"]);

  if (error) throw new Error(error.message);

  // se tiver um curso concluído pra habilidade ela tá feita, se só inscrito tá em andamento
  const estados = new Map<number, EstadoMarco>();
  for (const linha of (data ?? []) as unknown as LinhaInscricao[]) {
    for (const { idhabilidade } of linha.curso?.desenvolve ?? []) {
      if (linha.status === "concluido") estados.set(idhabilidade, "concluida");
      else if (!estados.has(idhabilidade)) estados.set(idhabilidade, "em_curso");
    }
  }

  // a trilha lê da esquerda pra direita: o que já foi feito, o que tá rolando, o que falta
  return habilidades
    .map((habilidade) => ({
      id: habilidade.id,
      nome: habilidade.nome,
      estado: estados.get(habilidade.id) ?? "falta",
    }))
    .sort((a, b) => ordem[a.estado] - ordem[b.estado]);
};
