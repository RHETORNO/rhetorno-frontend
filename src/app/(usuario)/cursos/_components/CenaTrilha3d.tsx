"use client";

import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import Link from "next/link";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useTheme } from "next-themes";
import * as THREE from "three";
import type { EstadoMarco, Marco } from "../_lib/marcosTrilha";

// o fundo agora é transparente, então a trilha troca de cor junto com o tema
// no escuro são as cores da sala da mentoria IA, pra conversar com a Orb
const paletas = {
  escuro: {
    linha: "#2A4170",
    feito: "#9FE8FF",
    andamento: "#FFB547",
    falta: "#6B7FA8",
    fundo: "#0a0a0a", // miolo do anel "falta", igual ao fundo da página
    voce: "#E8EEF9",
    cabeca: "#ffffff",
  },
  claro: {
    linha: "#C3D1EF",
    feito: "#1A56DB",
    andamento: "#D97706",
    falta: "#94A3B8",
    fundo: "#ffffff",
    voce: "#0F1B3D",
    cabeca: "#0F1B3D",
  },
};

type Paleta = typeof paletas.escuro;

const textoEstado: Record<EstadoMarco, string> = {
  concluida: "Concluída",
  em_curso: "Em andamento",
  falta: "Falta",
};

type Props = {
  marcos: Marco[];
  hrefs: string[];
  selecionada: string;
};

// os pontos da trilha: começa em "você" e serpenteia passando por cada marco
const montarPontos = (quantos: number, largura: number) => {
  const metade = Math.min(largura * 0.42, 4.6);
  const total = quantos + 1;
  return Array.from({ length: total }, (_, i) => {
    const t = total === 1 ? 0 : i / (total - 1);
    const x = -metade + t * metade * 2;
    const y = Math.sin(t * Math.PI * 1.6 + 0.4) * 0.55 - 0.1;
    const z = Math.cos(t * Math.PI * 2.2) * 0.45;
    return new THREE.Vector3(x, y, z);
  });
};

const Poeira = ({ reduzir, cor }: { reduzir: boolean; cor: string }) => {
  const ref = useRef<THREE.Points>(null);
  const posicoes = useMemo(() => {
    // aleatório mas sempre igual, pra não mudar a cada render
    let semente = 7;
    const aleatorio = () => {
      semente = (semente * 16807) % 2147483647;
      return semente / 2147483647;
    };
    const lista = new Float32Array(160 * 3);
    for (let i = 0; i < lista.length; i += 3) {
      lista[i] = (aleatorio() - 0.5) * 14;
      lista[i + 1] = (aleatorio() - 0.5) * 5;
      lista[i + 2] = (aleatorio() - 0.5) * 6 - 1.5;
    }
    return lista;
  }, []);

  useFrame((_, delta) => {
    if (!reduzir && ref.current) ref.current.rotation.y += delta * 0.01;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[posicoes, 3]} />
      </bufferGeometry>
      <pointsMaterial color={cor} size={0.022} transparent opacity={0.28} depthWrite={false} />
    </points>
  );
};

type CenaProps = Props & {
  rotulos: RefObject<(HTMLAnchorElement | null)[]>;
  reduzir: boolean;
  cores: Paleta;
};

const Cena = ({ marcos, selecionada, rotulos, reduzir, cores }: CenaProps) => {
  const largura = useThree((estado) => estado.viewport.width);
  const grupo = useRef<THREE.Group>(null);
  const trilha = useRef<THREE.Mesh>(null);
  const trilhaFeita = useRef<THREE.Mesh>(null);
  const luz = useRef<THREE.Group>(null);
  const marcosRef = useRef<(THREE.Group | null)[]>([]);
  const pulsos = useRef<(THREE.Mesh | null)[]>([]);

  // o único momento "de entrada": a trilha se desenha da esquerda pra direita
  const revelado = useRef(reduzir ? 1 : 0);
  const andar = useRef(0);
  const tempo = useRef(0);
  const vetor = useMemo(() => new THREE.Vector3(), []);

  const pontos = useMemo(() => montarPontos(marcos.length, largura), [marcos.length, largura]);
  const curva = useMemo(() => new THREE.CatmullRomCurve3(pontos, false, "centripetal"), [pontos]);

  const feitas = marcos.filter((marco) => marco.estado === "concluida").length;
  // na CatmullRom o ponto i fica em t = i / (total - 1), então dá pra cortar a curva no último marco feito
  const fimFeito = feitas / marcos.length;
  const curvaFeita = useMemo(() => {
    if (feitas === 0) return null;
    const amostras = Array.from({ length: 40 }, (_, i) => curva.getPoint((i / 39) * fimFeito));
    return new THREE.CatmullRomCurve3(amostras);
  }, [curva, feitas, fimFeito]);

  useFrame((estado, delta) => {
    revelado.current = reduzir ? 1 : THREE.MathUtils.damp(revelado.current, 1, 1.8, delta);
    tempo.current += delta;
    const r = revelado.current;

    for (const malha of [trilha.current, trilhaFeita.current]) {
      if (!malha) continue;
      const indices = malha.geometry.index?.count ?? 0;
      const ate = malha === trilhaFeita.current ? Math.min(1, r / Math.max(fimFeito, 0.001)) : r;
      malha.geometry.setDrawRange(0, Math.floor(indices * ate));
    }

    // parallax leve seguindo o mouse
    if (grupo.current && !reduzir) {
      grupo.current.rotation.y = THREE.MathUtils.damp(grupo.current.rotation.y, estado.pointer.x * 0.12, 3, delta);
      grupo.current.rotation.x = THREE.MathUtils.damp(grupo.current.rotation.x, -estado.pointer.y * 0.06, 3, delta);
    }

    // cada marco aparece quando a trilha chega nele
    marcos.forEach((marco, i) => {
      const t = (i + 1) / marcos.length;
      const alvo = r >= t - 0.02 ? (marco.nome === selecionada ? 1.35 : 1) : 0;
      const objeto = marcosRef.current[i];
      if (objeto) objeto.scale.setScalar(THREE.MathUtils.damp(objeto.scale.x, alvo, 6, delta));

      const pulso = pulsos.current[i];
      if (pulso && !reduzir) {
        const fase = (tempo.current * 0.8 + i * 0.3) % 1;
        pulso.scale.setScalar(1 + fase * 1.4);
        (pulso.material as THREE.MeshBasicMaterial).opacity = 0.55 * (1 - fase);
      }
    });

    // a luz anda pela trilha inteira, em velocidade constante (getPointAt usa o comprimento)
    if (luz.current) {
      if (reduzir) {
        luz.current.position.copy(curva.getPoint(fimFeito));
      } else {
        andar.current = (andar.current + delta / 7) % 1;
        luz.current.children.forEach((filho, i) => {
          const t = (andar.current - i * 0.012 + 1) % 1;
          filho.position.copy(curva.getPointAt(t));
        });
        luz.current.visible = r > 0.98;
      }
    }

    // os nomes são HTML de verdade (links), então eu projeto a posição 3D na tela
    const { camera, size } = estado;
    grupo.current?.updateMatrixWorld();
    marcos.forEach((_, i) => {
      const elemento = rotulos.current?.[i];
      if (!elemento || !grupo.current) return;
      vetor.copy(pontos[i + 1]).applyMatrix4(grupo.current.matrixWorld).project(camera);
      const x = (vetor.x * 0.5 + 0.5) * size.width;
      const y = (-vetor.y * 0.5 + 0.5) * size.height;
      const acima = i % 2 === 0;
      elemento.style.transform = `translate(${x}px, ${y}px) translate(-50%, ${acima ? "calc(-100% - 18px)" : "18px"})`;
      elemento.style.opacity = r >= (i + 1) / marcos.length - 0.02 ? "1" : "0";
    });
  });

  return (
    <group ref={grupo}>
      <mesh ref={trilha}>
        <tubeGeometry args={[curva, 260, 0.016, 8, false]} />
        <meshBasicMaterial color={cores.linha} />
      </mesh>

      {curvaFeita && (
        <mesh ref={trilhaFeita}>
          <tubeGeometry args={[curvaFeita, 120, 0.026, 8, false]} />
          <meshBasicMaterial color={cores.feito} />
        </mesh>
      )}

      {/* ponto de partida: você */}
      <mesh position={pontos[0]}>
        <sphereGeometry args={[0.07, 20, 20]} />
        <meshBasicMaterial color={cores.voce} />
      </mesh>

      {marcos.map((marco, i) => (
        <group
          key={marco.id}
          position={pontos[i + 1]}
          ref={(el) => {
            marcosRef.current[i] = el;
            // começa escondido uma vez só; se eu pusesse scale como prop, cada render zerava de novo
            if (el && !el.userData.iniciado) {
              el.scale.setScalar(reduzir ? 1 : 0);
              el.userData.iniciado = true;
            }
          }}
        >
          {marco.estado === "falta" ? (
            <>
              <mesh>
                <sphereGeometry args={[0.1, 24, 24]} />
                <meshBasicMaterial color={cores.fundo} />
              </mesh>
              <mesh>
                <torusGeometry args={[0.12, 0.018, 12, 40]} />
                <meshBasicMaterial color={cores.falta} />
              </mesh>
            </>
          ) : (
            <>
              <mesh>
                <sphereGeometry args={[0.12, 24, 24]} />
                <meshBasicMaterial color={marco.estado === "concluida" ? cores.feito : cores.andamento} />
              </mesh>
              <mesh>
                <torusGeometry args={[0.19, 0.008, 8, 48]} />
                <meshBasicMaterial
                  color={marco.estado === "concluida" ? cores.feito : cores.andamento}
                  transparent
                  opacity={0.35}
                />
              </mesh>
            </>
          )}

          {/* quem tá em andamento pulsa, pra mostrar que é o próximo passo */}
          {marco.estado === "em_curso" && (
            <mesh
              ref={(el) => {
                pulsos.current[i] = el;
              }}
            >
              <torusGeometry args={[0.15, 0.01, 8, 48]} />
              <meshBasicMaterial color={cores.andamento} transparent opacity={0} depthWrite={false} />
            </mesh>
          )}
        </group>
      ))}

      {/* a luz que percorre a trilha, com um rastro curto */}
      <group ref={luz} visible={reduzir}>
        {Array.from({ length: reduzir ? 1 : 7 }, (_, i) => (
          <mesh key={i}>
            <sphereGeometry args={[i === 0 ? 0.055 : 0.04 - i * 0.004, 16, 16]} />
            <meshBasicMaterial color={i === 0 ? cores.cabeca : cores.feito} transparent opacity={1 - i * 0.13} />
          </mesh>
        ))}
      </group>

      <Poeira reduzir={reduzir} cor={cores.feito} />
    </group>
  );
};

const corEstado: Record<EstadoMarco, string> = {
  concluida: "text-[#1A56DB] dark:text-[#9FE8FF]",
  em_curso: "text-[#B45309] dark:text-[#FFB547]",
  falta: "text-[#64748b] dark:text-[#E8EEF9]/55",
};

const CenaTrilha3d = ({ marcos, hrefs, selecionada }: Props) => {
  const caixa = useRef<HTMLDivElement>(null);
  const rotulos = useRef<(HTMLAnchorElement | null)[]>([]);
  const [reduzir] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [visivel, setVisivel] = useState(true);
  const { resolvedTheme } = useTheme();
  const cores = resolvedTheme === "light" ? paletas.claro : paletas.escuro;

  // fora da tela não precisa ficar desenhando
  useEffect(() => {
    const alvo = caixa.current;
    if (!alvo) return;
    const observador = new IntersectionObserver(([entrada]) => setVisivel(entrada.isIntersecting));
    observador.observe(alvo);
    return () => observador.disconnect();
  }, []);

  return (
    <div ref={caixa} className="relative h-[280px] w-full md:h-[340px]">
      <Canvas
        aria-hidden
        dpr={[1, 1.75]}
        frameloop={visivel ? "always" : "never"}
        camera={{ position: [0, 0.5, 9], fov: 35 }}
        gl={{ antialias: true, alpha: true }}
      >
        <Cena marcos={marcos} hrefs={hrefs} selecionada={selecionada} rotulos={rotulos} reduzir={reduzir} cores={cores} />
      </Canvas>

      <ol className="pointer-events-none absolute inset-0 m-0 list-none p-0">
        {marcos.map((marco, i) => {
          const ativa = marco.nome === selecionada;
          return (
            <li key={marco.id}>
              <Link
                href={hrefs[i]}
                scroll={false}
                aria-current={ativa ? "true" : undefined}
                aria-label={
                  marco.dica
                    ? `${marco.nome}: ${marco.dica}. Analisar meu currículo`
                    : `${marco.nome}: ${textoEstado[marco.estado]}. ${ativa ? "Remover filtro" : "Ver cursos dessa habilidade"}`
                }
                ref={(el) => {
                  rotulos.current[i] = el;
                }}
                className={`pointer-events-auto absolute top-0 left-0 opacity-0 flex max-w-[150px] flex-col items-center rounded-[8px] px-2 py-1 text-center whitespace-nowrap transition-[opacity,background-color] duration-300 hover:bg-[#0f1b3d]/[0.06] dark:hover:bg-white/[0.07] focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1A56DB] dark:focus-visible:outline-[#9FE8FF] ${
                  ativa ? "bg-[#0f1b3d]/[0.07] dark:bg-white/[0.08]" : ""
                }`}
              >
                <span className="max-w-full truncate text-[13px] leading-4 font-semibold text-[#2d2d2d] dark:text-[#E8EEF9]">{marco.nome}</span>
                <span className={`text-[11px] leading-4 ${corEstado[marco.estado]}`}>
                  {marco.dica ?? textoEstado[marco.estado]}
                </span>
              </Link>
            </li>
          );
        })}
      </ol>
    </div>
  );
};

export default CenaTrilha3d;
