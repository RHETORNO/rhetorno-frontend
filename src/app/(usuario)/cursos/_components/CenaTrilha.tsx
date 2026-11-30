"use client";

import dynamic from "next/dynamic";

// o three.js é pesado, então a cena só carrega no navegador, igual a Orb da Home
const CenaTrilha = dynamic(() => import("./CenaTrilha3d"), {
  ssr: false,
  loading: () => <div className="h-[280px] w-full md:h-[340px]" />,
});

export default CenaTrilha;
