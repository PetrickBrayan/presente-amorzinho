import { Carruagem, Casal, Castelo, Estrelas, Lua, Nuvens, Palco, Pinheiro } from "./Silhuetas";

export const FUNDOS = [
  "linear-gradient(#0a1330, #2a1750 55%, #6a2a5a)",
  "linear-gradient(#06151a, #0e2a30 60%, #0a1a16)",
  "linear-gradient(#2a0f24, #5a1a3a 60%, #7a2a3a)",
  "linear-gradient(#050a22, #1c1250 55%, #5a2a6a)",
  "linear-gradient(#070b24, #241553 50%, #8a3a6a 88%)",
];

/* 1 · O portão */
export function CenaPortao({ vestido }: { vestido: string }) {
  const lanterna = (x: number, atraso: number) => (
    <g className="balanca" style={{ animationDelay: `${atraso}s` }}>
      <line x1={x} y1={268} x2={x} y2={300} stroke="#8a6a2a" strokeWidth={2} />
      <circle cx={x} cy={310} r={20} fill="#ffd77a" opacity={0.18} />
      <rect x={x - 7} y={298} width={14} height={20} rx={4} fill="#ffd77a" className="janela" />
    </g>
  );
  return (
    <Palco>
      <Estrelas />
      <Lua />
      <path d="M0 340 Q100 305 200 330 T400 322 V500 H0 Z" fill="#0c1d1a" />
      <Castelo x={200} y={338} s={0.85} />
      <polygon points="178,338 222,338 340,500 60,500" fill="#2a2038" />
      <line
        x1={200}
        y1={340}
        x2={200}
        y2={500}
        stroke="#d9b872"
        strokeWidth={2}
        strokeDasharray="3 12"
        opacity={0.6}
      />
      {/* portão */}
      <rect x={18} y={246} width={40} height={254} fill="#1a1230" />
      <rect x={342} y={246} width={40} height={254} fill="#1a1230" />
      <rect x={12} y={238} width={52} height={14} fill="#241a44" />
      <rect x={336} y={238} width={52} height={14} fill="#241a44" />
      <path d="M38 240 Q200 120 362 240" fill="none" stroke="#d9b872" strokeWidth={5} />
      <path
        d="M38 252 Q200 140 362 252"
        fill="none"
        stroke="#d9b872"
        strokeWidth={1.5}
        opacity={0.6}
      />
      <path d="M180 164 l20 -22 l20 22 l-20 14 z" fill="#d9b872" />
      {lanterna(70, 0)}
      {lanterna(330, 0.7)}
      <Casal x={200} y={490} s={1.2} vestido={vestido} />
    </Palco>
  );
}

/* 2 · A trilha dos vagalumes */
export function CenaFloresta({ acesas, vestido }: { acesas: number; vestido: string }) {
  return (
    <Palco>
      <Estrelas quantidade={30} />
      <Lua x={90} y={80} r={22} />
      {[20, 95, 175, 255, 335, 400].map((x, i) => (
        <Pinheiro key={`f${i}`} x={x} y={360} s={0.9} cor="#0f2a2a" />
      ))}
      {[-10, 60, 140, 245, 320, 385].map((x, i) => (
        <Pinheiro key={`m${i}`} x={x} y={405} s={1.3} cor="#0b211d" />
      ))}
      <path d="M0 410 Q200 380 400 410 V500 H0 Z" fill="#081612" />
      <path
        d="M200 500 Q130 440 205 400 Q270 365 200 330"
        fill="none"
        stroke="#ffd77a"
        strokeWidth={5}
        strokeDasharray="2 12"
        strokeLinecap="round"
        opacity={0.12 + acesas * 0.17}
        style={{ transition: "opacity 0.8s" }}
      />
      {[-20, 10, 360, 420].map((x, i) => (
        <Pinheiro key={`n${i}`} x={x} y={500} s={2} cor="#050d0b" />
      ))}
      <Casal x={205} y={488} s={0.95} vestido={vestido} />
    </Palco>
  );
}

/* 3 · A valsa */
export function CenaBaile({ girando, vestido }: { girando: number; vestido: string }) {
  const arco = (x: number) => (
    <g>
      <path
        d={`M${x} 330 V170 a40 40 0 0 1 80 0 V330 Z`}
        fill="#10184a"
        stroke="#d9b872"
        strokeWidth={3}
      />
      <circle cx={x + 25} cy={160} r={1.6} fill="#f3ead7" className="twinkle" />
      <circle
        cx={x + 55}
        cy={190}
        r={1.2}
        fill="#f3ead7"
        className="twinkle"
        style={{ animationDelay: "1s" }}
      />
      <circle
        cx={x + 38}
        cy={230}
        r={1.4}
        fill="#f3ead7"
        className="twinkle"
        style={{ animationDelay: "2s" }}
      />
    </g>
  );
  return (
    <Palco>
      <rect x={0} y={0} width={400} height={400} fill="#3a1228" opacity={0.5} />
      {arco(40)}
      {arco(160)}
      {arco(280)}
      {/* lustre */}
      <line x1={200} y1={0} x2={200} y2={46} stroke="#d9b872" strokeWidth={2} />
      <ellipse cx={200} cy={60} rx={64} ry={10} fill="none" stroke="#d9b872" strokeWidth={3} />
      <path d="M140 60 L200 46 L260 60" fill="none" stroke="#d9b872" strokeWidth={1.5} />
      {[-56, -28, 0, 28, 56].map((dx, i) => (
        <g key={dx}>
          <rect x={200 + dx - 2} y={44} width={4} height={14} fill="#f3ead7" />
          <ellipse
            cx={200 + dx}
            cy={41}
            rx={3}
            ry={5}
            fill="#ffd77a"
            className="janela"
            style={{ animationDelay: `${i * 0.3}s` }}
          />
        </g>
      ))}
      <ellipse cx={200} cy={60} rx={120} ry={60} fill="#ffd77a" opacity={0.06} />
      {/* cortinas */}
      <path d="M0 0 H46 Q30 200 52 400 H0 Z" fill="#7a1f3a" />
      <path d="M400 0 H354 Q370 200 348 400 H400 Z" fill="#7a1f3a" />
      <path d="M46 0 Q30 200 52 400" fill="none" stroke="#d9b872" strokeWidth={2} opacity={0.7} />
      <path
        d="M354 0 Q370 200 348 400"
        fill="none"
        stroke="#d9b872"
        strokeWidth={2}
        opacity={0.7}
      />
      {/* piso */}
      <rect x={0} y={400} width={400} height={100} fill="#2b0f1e" />
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
        <line
          key={i}
          x1={200}
          y1={400}
          x2={-200 + i * 114}
          y2={500}
          stroke="#d9b872"
          strokeWidth={0.8}
          opacity={0.25}
        />
      ))}
      {[420, 445, 475].map((y) => (
        <line
          key={y}
          x1={0}
          y1={y}
          x2={400}
          y2={y}
          stroke="#d9b872"
          strokeWidth={0.8}
          opacity={0.25}
        />
      ))}
      <ellipse cx={200} cy={462} rx={110} ry={16} fill="#ffd77a" opacity={0.08} />
      <g key={girando} className={girando ? "giro" : "balanco"}>
        <Casal x={182} y={470} s={1.9} vestido={vestido} />
      </g>
    </Palco>
  );
}

/* 4 · A carruagem */
export function CenaCarruagem() {
  return (
    <Palco>
      <Estrelas />
      <Lua x={90} y={110} r={42} />
      <Nuvens y={380} classe="nuvem-b" cor="#3a2a6a" opacidade={0.5} />
      <Castelo x={300} y={470} s={0.55} />
      <Nuvens y={430} classe="nuvem-a" cor="#5a3a82" opacidade={0.7} />
      <g className="flutuar">
        <Carruagem x={205} y={250} s={1.5} />
      </g>
    </Palco>
  );
}

/* 5 · O castelo e os fogos */
export function CenaCastelo({ vestido }: { vestido: string }) {
  return (
    <Palco>
      <Estrelas />
      <Lua x={64} y={78} r={20} />
      <path d="M0 382 Q120 360 220 376 T400 370 V392 H0 Z" fill="#0d1630" />
      <Castelo x={200} y={392} s={1.4} />
      {/* lago com reflexo */}
      <g transform="translate(0 784) scale(1 -1)" opacity={0.22}>
        <Castelo x={200} y={392} s={1.4} luzes={false} />
      </g>
      <rect x={0} y={392} width={400} height={108} fill="#0e1538" opacity={0.55} />
      {[400, 418, 440, 466].map((y, i) => (
        <line
          key={y}
          x1={60 + i * 18}
          y1={y}
          x2={340 - i * 18}
          y2={y}
          stroke="#ffd77a"
          strokeWidth={1}
          strokeDasharray="14 22"
          opacity={0.25}
          className="brilho-lago"
          style={{ animationDelay: `${i * 0.5}s` }}
        />
      ))}
      <path d="M0 482 Q200 458 400 482 V500 H0 Z" fill="#070d1c" />
      <Casal x={200} y={494} s={0.75} vestido={vestido} />
    </Palco>
  );
}
