import type { Mentor, Turno } from "./tipos"

export const Turnos: {
  id: Turno;
  faixa: string
}[] = [
    { id: "manha", faixa: "6h às 12h" },
    { id: "tarde", faixa: "12h às 18h" },
    { id: "noite", faixa: "18h às 22h" }
  ]

export type Horario = {
  id: number;
  hora: string;
  fim: string;
  turno: Turno;
  ocupado: boolean;
}

const chaveDia = (dia: Date) => {
  const mes = String(dia.getMonth() + 1).padStart(2, "0")
  const numero = String(dia.getDate()).padStart(2, "0")
  return `${dia.getFullYear()}-${mes}-${numero}`
}

const lerData = (texto: string) => {
  //odeio regex
  const partes = /^(\d{4})-(\d{2})-(\d{2})$/.exec(texto);
  if (!partes) return null;

  const dia = new Date(Number(partes[1]), Number(partes[2]) - 1, Number(partes[3]))
  return chaveDia(dia) === texto ? dia : null; 
}

const mesmoDia = (a: Date, b: Date) => {
  return chaveDia(a) === chaveDia(b)
}

export const Meses_Disponiveis = 3;

const inicioDoDia = (data: Date) => {
  return new Date(data.getFullYear(), data.getMonth(), data.getDate())
}

const mesesAgendaveis = (hoje: Date) => {
  return Array.from(
    { length: Meses_Disponiveis },
    (_, i) => new Date(hoje.getFullYear(), hoje.getMonth() + i, 1)
  )
}

const dentroDoPeriodo = (dia: Date, hoje: Date) => {
  const ultimoDia = new Date(hoje.getFullYear(), hoje.getMonth() + Meses_Disponiveis, 0)
  return dia >= inicioDoDia(hoje) && dia <= ultimoDia
}

const atendeNoDia = (mentor: Mentor, dia: Date) => {
  const chave = chaveDia(dia)
  return mentor.horarios.some((item) => item.dia === chave && item.livre)
}

const horariosDoDia = (mentor: Mentor, dia: Date, agora: Date): Horario[] => {
  const chave = chaveDia(dia)

  return mentor.horarios
    .filter((item) => {
      if (item.dia !== chave) return false;
      const [h, m] = item.hora.split(":").map(Number)
      return new Date(dia.getFullYear(), dia.getMonth(), dia.getDate(), h, m) > agora
    })
    .map((item) => ({
      id: item.id,
      hora: item.hora,
      fim: item.fim,
      turno: item.turno,
      ocupado: !item.livre
    }))
}

export { horariosDoDia, atendeNoDia, dentroDoPeriodo, mesesAgendaveis, mesmoDia, lerData, chaveDia, inicioDoDia }