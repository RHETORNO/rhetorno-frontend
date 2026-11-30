import Link from "next/link";
import {
  ArrowRight,
  Award,
  BadgeCheck,
  Building2,
  CheckCircle2,
  ClipboardCheck,
  Sparkles,
  Zap,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { CursoComDados, StatusInscricao } from "../_lib/tipos";
import { formatarCarga, formatarLocal, rotulo } from "../_lib/utils";
import BotaoSalvar from "./BotaoSalvar";

// Etiquetas para quem já se inscreveu. Vêm do enum status_inscricao do Supabase.
// "inscrito" = a pessoa INFORMOU que se inscreveu na instituição.
// Não dizemos "em andamento", porque não acompanhamos o curso (ele é externo).
// ("salvo" não está aqui: para ele o card mostra o próprio botão Salvar, marcado.)
const ETAPAS: Record<
  Extract<StatusInscricao, "inscrito" | "concluido">,
  { texto: string; cor: string; icone: React.ReactNode }
> = {
  inscrito: {
    texto: "Inscrito",
    cor: "bg-[#fff4d6] dark:bg-amber-500/15 text-[#8a5a00] dark:text-amber-300",
    icone: <ClipboardCheck className="size-3.5" aria-hidden />,
  },
  concluido: {
    texto: "Concluído",
    cor: "bg-[#e6f6ea] dark:bg-emerald-500/15 text-[#1e7b34] dark:text-emerald-300",
    icone: <CheckCircle2 className="size-3.5" aria-hidden />,
  },
};

export default function CardCurso({ curso }: { curso: CursoComDados }) {
  const href = `/cursos/${curso.id}`;

  const habilidades = curso.desenvolve
    .map((item) => item.habilidade)
    .filter((habilidade) => habilidade !== null);

  // Formato + turno: "Presencial · Manhã" ou só "Online (EAD)".
  const formato = [rotulo(curso.modalidade), rotulo(curso.turno)].filter(Boolean).join(" · ");
  const online = curso.modalidade === "EAD";

  const etapa =
    curso.status === "inscrito" || curso.status === "concluido" ? ETAPAS[curso.status] : null;

  return (
    <article className="flex h-full flex-col gap-3 rounded-[16px] border border-[#d9d9d9] dark:border-border bg-white dark:bg-card p-5 shadow-[0px_2px_6px_rgba(0,0,0,0.06)] transition duration-300 hover:border-[#1a56db] dark:hover:border-blue-400 hover:shadow-md">

      <div className="flex flex-col gap-1">
        <h3 className="text-[18px] font-semibold text-[#2d2d2d] dark:text-foreground">
          <Link href={href} className="hover:text-[#1a56db] dark:hover:text-blue-200 hover:underline">
            {curso.titulo}
          </Link>
        </h3>
        <p className="flex items-center gap-2 text-sm text-[#595959] dark:text-muted-foreground">
          <Building2 className="size-4 shrink-0" aria-hidden />
          {curso.instituicao_nome}
        </p>
      </div>

      {/* line-clamp-2: mostra só 2 linhas; o texto inteiro está na página do curso. */}
      <p className="line-clamp-2 text-sm text-[#454545] dark:text-foreground">{curso.descricao}</p>

      <dl className="grid grid-cols-2 gap-3 text-xs">
        <div>
          <dt className="text-[#595959] dark:text-muted-foreground">Carga horária</dt>
          <dd className="font-semibold text-[#2d2d2d] dark:text-foreground">
            {formatarCarga(curso.carga_horaria_h, true) || "Não informada"}
          </dd>
        </div>
        <div>
          <dt className="text-[#595959] dark:text-muted-foreground">Formato</dt>
          <dd className="font-semibold text-[#2d2d2d] dark:text-foreground">{formato || "Não informado"}</dd>
        </div>
        {!online && (
          <div className="col-span-2">
            <dt className="text-[#595959] dark:text-muted-foreground">Local</dt>
            <dd className="font-semibold text-[#2d2d2d] dark:text-foreground">
              {formatarLocal(curso.cidade, curso.uf)}
            </dd>
          </div>
        )}
      </dl>

      {/* Habilidades do curso. As que faltam no SEU currículo ficam em destaque. */}
      {habilidades.length > 0 && (
        <div className="flex flex-col gap-1.5">
          <p className="text-xs text-[#595959] dark:text-muted-foreground">
            {habilidades.length === 1 ? "Habilidade desenvolvida" : "Habilidades desenvolvidas"}
          </p>
          <ul className="flex flex-wrap gap-1.5">
            {habilidades.map((habilidade) => {
              const faltaParaVoce = curso.faltantes.includes(habilidade.nome);
              return (
                <li
                  key={habilidade.id}
                  className={cn(
                    "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold",
                    faltaParaVoce
                      ? "bg-[#eaf1ff] dark:bg-blue-500/15 text-[#1a56db] dark:text-blue-300"
                      : "bg-[#f1f3f7] dark:bg-muted text-[#454545] dark:text-foreground",
                  )}
                >
                  {faltaParaVoce && <Sparkles className="size-3.5" aria-hidden />}
                  {habilidade.nome}
                  {faltaParaVoce && <span className="sr-only">(falta no seu currículo)</span>}
                </li>
              );
            })}
          </ul>
        </div>
      )}

      <div className="mt-auto flex items-center justify-between gap-3 border-t border-[#e5e5e5] dark:border-border pt-3">
        {etapa ? (
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${etapa.cor}`}
          >
            {etapa.icone}
            {etapa.texto}
          </span>
        ) : (
          <BotaoSalvar idCurso={curso.id} salvo={curso.status === "salvo"} tamanho="pequeno" />
        )}

        <Link
          href={href}
          className="inline-flex items-center gap-1 text-sm font-semibold text-[#1a56db] dark:text-blue-300 hover:underline"
        >
          Ver curso
          <ArrowRight className="size-4" aria-hidden />
          <span className="sr-only">: {curso.titulo}</span>
        </Link>
      </div>
    </article>
  );
}
