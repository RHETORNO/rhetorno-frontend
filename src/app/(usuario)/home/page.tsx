import { Suspense } from "react";
import { getCurrentUser } from "@/lib/supabase/auth";
import CardAcao from "./_components/CardAcao";
import CardSimulacao from "./_components/CardSimulacao";
import PrimeirosPassos from "./_components/PrimeirosPassos";
import ProximoCompromisso from "./_components/ProximoCompromisso";
import ProximoPasso from "./_components/ProximoPasso";
import VagasRecomendadas from "./_components/VagasRecomendadas";
import VagasVazias from "./_components/VagasVazias";
import { buscarHome, type AnaliseResumo } from "./_lib/buscarHome";
import { homeMock, type CardAcaoDados, type ProximoPassoDados } from "./homeMock";

// troca o texto de exemplo pelo que veio da análise de verdade
function proximoPassoComAnalise(analise: AnaliseResumo): ProximoPassoDados {
  const progresso = analise.pontuacao ?? 0;
  const alvo = analise.cargoAlvo ? `para vagas de ${analise.cargoAlvo}` : "para se candidatar";
  const [primeiraMelhoria] = analise.pontosMelhoria;

  return {
    ...homeMock.realizar.proximoPasso,
    titulo: `Seu currículo está ${progresso}% pronto ${alvo}`,
    descricao:
      primeiraMelhoria ??
      "Seu currículo está bem encaminhado. Abra a análise para ver os detalhes.",
    progresso,
    linkSecundario: `/analise-curriculo/${analise.id}`,
  };
}

// o card da simulação fala do cargo que a pessoa escolheu, não sempre Front-end Júnior
function cardsComCargo(cards: CardAcaoDados[], cargo: string | null): CardAcaoDados[] {
  if (!cargo) return cards;

  return cards.map((card) =>
    card.comOrb
      ? {
          ...card,
          descricao: `Simule uma entrevista para ${cargo} e receba um retorno sobre suas respostas em 15 minutos.`,
        }
      : card,
  );
}

async function HomeConteudo() {
  const user = await getCurrentUser();
  const { analise, compromisso, vagas } = await buscarHome(user.id);

  // ter análise concluída é o que separa o "primeiro uso" da Home normal
  const temCurriculo = analise !== null;
  const estado = temCurriculo ? homeMock.realizar : homeMock.primeiroUso;
  const proximoPasso = analise ? proximoPassoComAnalise(analise) : estado.proximoPasso;
  const cards = cardsComCargo(estado.cardsLaterais, analise?.cargoAlvo ?? null);
  const nome = user.user_metadata.full_name || user.email;

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-1">
        <h1 className="text-[25px] text-balance text-black dark:text-foreground">
          {estado.saudacao}, {nome}
        </h1>
        <p className="text-sm text-[#64748b] dark:text-muted-foreground">{estado.subtitulo}</p>
      </header>

      <div className="grid grid-cols-1 gap-6 min-[1200px]:grid-cols-[minmax(0,1fr)_380px]">
        <ProximoPasso {...proximoPasso} />

        {temCurriculo ? (
          <ProximoCompromisso compromisso={compromisso} />
        ) : (
          <PrimeirosPassos etapas={homeMock.etapas} />
        )}

        {temCurriculo ? <VagasRecomendadas vagas={vagas} /> : <VagasVazias />}

        <div className="flex flex-col gap-4">
          {cards.map((card) =>
            card.comOrb ? (
              <CardSimulacao key={card.titulo} {...card} />
            ) : (
              <CardAcao key={card.titulo} {...card} />
            ),
          )}
        </div>
      </div>
    </div>
  );
}

// esqueleto no mesmo formato da Home pra nada pular quando os dados chegam
function HomeCarregando() {
  const bloco = "rounded-[16px] bg-gray-200 animate-pulse motion-reduce:animate-none dark:bg-muted";

  return (
    <div className="flex flex-col gap-6" aria-busy="true" aria-label="Carregando sua página inicial">
      <div className="flex flex-col gap-2">
        <div className="h-8 w-64 rounded-md bg-gray-200 animate-pulse motion-reduce:animate-none dark:bg-muted" />
        <div className="h-4 w-96 max-w-full rounded-md bg-gray-200 animate-pulse motion-reduce:animate-none dark:bg-muted" />
      </div>
      <div className="grid grid-cols-1 gap-6 min-[1200px]:grid-cols-[minmax(0,1fr)_380px]">
        <div className={`h-[300px] ${bloco}`} />
        <div className={`h-[300px] ${bloco}`} />
        <div className={`h-[240px] ${bloco}`} />
        <div className={`h-[200px] ${bloco}`} />
      </div>
    </div>
  );
}

// com o cacheComponents ligado, tudo que lê dado do usuário tem que ficar dentro do Suspense
export default function Home() {
  return (
    <Suspense fallback={<HomeCarregando />}>
      <HomeConteudo />
    </Suspense>
  );
}
