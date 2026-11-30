import { connection } from "next/server";
import { getCurrentUser } from "@/lib/supabase/auth";
import type { Database, Tables } from "@/lib/supabase/database.types";
import { createClient } from "@/lib/supabase/server";
import type {
  Experiencia,
  Formacao,
  FormacaoAcademica,
  HorarioMentor,
  Mentor,
  MinhaMentoria,
  Turno,
} from "./tipos";

const fuso = "America/Sao_Paulo";
const porPagina = 1000; // o supabase devolve no máximo 1000 linhas por vez
const formatoUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

type LinhaVitrine = Database["public"]["Views"]["mentor_vitrine"]["Row"];
type LinhaHorario = Pick<Tables<"horario_disponivel">, "id" | "idmentor" | "inicio" | "fim" | "status">;

const formatoDia = new Intl.DateTimeFormat("en-CA", {
  timeZone: fuso,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});
const formatoHora = new Intl.DateTimeFormat("pt-BR", {
  timeZone: fuso,
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

// eu converto pro fuso de SP aqui no servidor, assim não importa se a vercel tá em UTC
const quebrarData = (iso: string) => {
  const data = new Date(iso);
  return { dia: formatoDia.format(data), hora: formatoHora.format(data) };
};

// "hoje" no fuso de SP, senão depois das 21h o servidor já acha que é amanhã
export const diaDeHoje = () => formatoDia.format(new Date());

const turnoDa = (hora: string): Turno => {
  const h = Number(hora.slice(0, 2));
  if (h < 12) return "manha";
  if (h < 18) return "tarde";
  return "noite";
};

const lerJson = <T,>(texto: string | null, padrao: T): T => {
  if (!texto) return padrao;
  try {
    return JSON.parse(texto) as T;
  } catch {
    return padrao;
  }
};

// idiomas pode vir como JSON ou "Português, Inglês", aceito os dois
const lerLista = (texto: string | null): string[] => {
  const lista = lerJson<unknown>(texto, null);
  if (Array.isArray(lista)) return lista.map(String);
  return (texto ?? "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
};

const paraHorario = (linha: LinhaHorario): HorarioMentor => {
  const inicio = quebrarData(linha.inicio);
  return {
    id: linha.id,
    dia: inicio.dia,
    hora: inicio.hora,
    fim: quebrarData(linha.fim).hora,
    turno: turnoDa(inicio.hora),
    livre: linha.status === "livre",
  };
};

const buscarHorarios = async ({ idMentor, soLivres }: { idMentor?: string; soLivres?: boolean }) => {
  const supabase = await createClient();
  const linhas: LinhaHorario[] = [];

  for (let de = 0; ; de += porPagina) {
    let consulta = supabase
      .from("horario_disponivel")
      .select("id, idmentor, inicio, fim, status")
      .gt("inicio", new Date().toISOString())
      .neq("status", "bloqueado");

    if (idMentor) consulta = consulta.eq("idmentor", idMentor);
    if (soLivres) consulta = consulta.eq("status", "livre");

    const { data, error } = await consulta
      .order("inicio")
      .order("id")
      .range(de, de + porPagina - 1);

    if (error) throw new Error(error.message);
    linhas.push(...data);
    if (data.length < porPagina) break;
  }

  return linhas;
};

const montarMentor = (linha: LinhaVitrine, horarios: HorarioMentor[]): Mentor => {
  const dias = new Set<number>();
  const turnos = new Set<Turno>();

  for (const item of horarios) {
    // meio-dia pra data não "voltar" um dia por causa de fuso
    dias.add(new Date(`${item.dia}T12:00:00`).getDay());
    turnos.add(item.turno);
  }

  return {
    id: linha.id ?? "",
    nome: linha.nome ?? "Mentor",
    bio: linha.bio ?? "",
    abordagem: linha.abordagem ?? "",
    fotoUrl: linha.foto_url ?? "",
    linkedinUrl: linha.linkedin_url ?? "",
    formacaoPrincipal: (linha.formacao_principal ?? "gestao-rh") as Formacao,
    formacoes: lerJson<FormacaoAcademica[]>(linha.formacoes, []),
    experiencias: lerJson<Experiencia[]>(linha.experiencias, []),
    idiomas: lerLista(linha.idiomas),
    servicos: linha.servicos ?? [],
    valorSessao: Number(linha.valor_sessao ?? 0),
    duracaoMinutos: linha.duracao_minutos ?? 60,
    atendeLibras: Boolean(linha.atende_libras),
    avaliacao: Number(linha.avaliacao ?? 5),
    agenda: {
      diasSemana: [...dias].sort((a, b) => a - b),
      turnos: (["manha", "tarde", "noite"] as Turno[]).filter((turno) => turnos.has(turno)),
    },
    horarios,
  };
};

export const buscarMentores = async (): Promise<Mentor[]> => {
  await connection();
  const supabase = await createClient();

  // na lista só preciso dos livres, é o que os filtros de dia e turno usam
  const [{ data, error }, horarios] = await Promise.all([
    supabase.from("mentor_vitrine").select("*").order("nome"),
    buscarHorarios({ soLivres: true }),
  ]);

  if (error) throw new Error(error.message);

  const porMentor = new Map<string, HorarioMentor[]>();
  for (const linha of horarios) {
    const lista = porMentor.get(linha.idmentor) ?? [];
    lista.push(paraHorario(linha));
    porMentor.set(linha.idmentor, lista);
  }

  return (data ?? []).map((linha) => montarMentor(linha, porMentor.get(linha.id ?? "") ?? []));
};

export const buscarMentor = async (id: string): Promise<Mentor | null> => {
  await connection();
  // id zoado na URL vira 404 em vez de erro do postgres
  if (!formatoUuid.test(id)) return null;

  const supabase = await createClient();
  const [{ data, error }, horarios] = await Promise.all([
    supabase.from("mentor_vitrine").select("*").eq("id", id).maybeSingle(),
    buscarHorarios({ idMentor: id }),
  ]);

  if (error) throw new Error(error.message);
  if (!data) return null;

  return montarMentor(data, horarios.map(paraHorario));
};

type LinhaMentoria = {
  id: number;
  tipo: string | null;
  link_chamada: string | null;
  idmentor: string;
  idhorario_disponivel: number;
  horario_disponivel: { inicio: string; fim: string };
};

// sem "diasAtras" vem só as que ainda não acabaram; a agenda pede uns dias pra trás pra mostrar as antigas
export const buscarMinhasMentorias = async ({ diasAtras = 0 }: { diasAtras?: number } = {}): Promise<MinhaMentoria[]> => {
  const user = await getCurrentUser();
  const supabase = await createClient();
  const agora = new Date();
  const desde = new Date(agora.getTime() - diasAtras * 24 * 60 * 60 * 1000);

  const { data, error } = await supabase
    .from("mentoria")
    .select("id, tipo, link_chamada, idmentor, idhorario_disponivel, horario_disponivel!inner(inicio, fim)")
    .eq("idperfil", user.id)
    .neq("status", "cancelada")
    .gte("horario_disponivel.fim", desde.toISOString());

  if (error) throw new Error(error.message);

  const linhas = (data ?? []) as unknown as LinhaMentoria[];
  if (linhas.length === 0) return [];

  // nome e foto vêm da view, porque a tabela perfil é fechada pelo RLS
  const ids = [...new Set(linhas.map((linha) => linha.idmentor))];
  const { data: mentores, error: erroMentores } = await supabase
    .from("mentor_vitrine")
    .select("id, nome, foto_url")
    .in("id", ids);

  if (erroMentores) throw new Error(erroMentores.message);

  const porId = new Map((mentores ?? []).map((mentor) => [mentor.id, mentor]));

  return linhas
    .map((linha) => {
      const inicio = quebrarData(linha.horario_disponivel.inicio);
      const mentor = porId.get(linha.idmentor);
      return {
        id: linha.id,
        idHorario: linha.idhorario_disponivel,
        mentorId: linha.idmentor,
        mentorNome: mentor?.nome ?? "Mentor",
        fotoUrl: mentor?.foto_url ?? "",
        servicoNome: linha.tipo ?? "Mentoria",
        dia: inicio.dia,
        hora: inicio.hora,
        fim: quebrarData(linha.horario_disponivel.fim).hora,
        link: linha.link_chamada ?? "",
        encerrada: new Date(linha.horario_disponivel.fim) < agora,
      };
    })
    .sort((a, b) => `${a.dia} ${a.hora}`.localeCompare(`${b.dia} ${b.hora}`));
};
