import { useId } from "react";
import { FAMILIES, getPlank } from "../../../shared/theseusCatalog";
import {
  calculateBalance,
  type GameState,
} from "../../../shared/theseusEngine";

function PatternMark({ pattern }: { pattern: string }) {
  if (pattern === "prism")
    return <path d="M0 22 14 0 28 22 14 44Z M0 22H28 M14 0V44" />;
  if (pattern === "lightning") return <path d="m18 0-11 21h13L8 44" />;
  if (pattern === "wave")
    return <path d="M-5 10Q7 0 20 10T45 10M-5 30Q7 20 20 30T45 30" />;
  if (pattern === "moon")
    return (
      <>
        <circle cx="14" cy="22" r="9" />
        <path d="M18 13a9 9 0 0 0 0 18" />
      </>
    );
  if (pattern === "circuit")
    return <path d="M0 8h14v14h14M0 35h14V22m-7-4v-5m14 20v-7" />;
  if (pattern === "parchment")
    return <path d="M0 9q14 5 28 0M0 22q14-5 28 0M0 35q14 5 28 0" />;
  if (pattern === "rune")
    return <path d="M14 2v40M4 12l10 8 10-8M4 32l10-8 10 8" />;
  if (pattern === "dots")
    return (
      <>
        <circle cx="7" cy="10" r="2" />
        <circle cx="21" cy="32" r="2" />
      </>
    );
  return <path d="M0 8q14 8 28 0M0 22q14-8 28 0M0 36q14 8 28 0" />;
}
export function TheseusShip({
  state,
  selected,
  onSelect,
  compact = false,
}: {
  state: GameState;
  selected?: string;
  onSelect?: (id: string) => void;
  compact?: boolean;
}) {
  const id = useId().replaceAll(":", "");
  const balance = calculateBalance(state);
  const family = FAMILIES.find(f => f.id === state.lead)!;
  const cols = Math.ceil(state.planks.length / 4);
  const width = Math.max(660, cols * 38 + 220);
  const tileWidth = (width - 220) / cols;
  const tilt = balance.stable
    ? 0
    : Math.min(12, balance.gapPercent / 2) *
      (balance.dominant === "aether" ? -1 : 1);
  const hull = `M 65 205 H ${width - 45} L ${width - 115} 329 Q ${width / 2} 380 125 330 Z`;
  const waveRepeats = Array.from(
    { length: Math.ceil(width / 160) },
    () => "t 160 0"
  ).join(" ");
  return (
    <div
      className="overflow-x-auto"
      style={{ scrollbarColor: "#3e5c61 #091b23" }}
    >
      <svg
        viewBox={`0 0 ${width} 405`}
        className="block w-full"
        style={{ minWidth: !compact && cols > 14 ? width : undefined }}
        aria-label={`${state.name}: ${state.planks.length} deszka, ${balance.stable ? "stabil hajó" : "egyensúlyvesztés"}, eltérés ${balance.gapPercent.toFixed(2)} százalék`}
        role="img"
      >
        <defs>
          <linearGradient id={`${id}-sea`} x2="0" y2="1">
            <stop stopColor="#081923" />
            <stop offset="1" stopColor="#0c3039" />
          </linearGradient>
          <linearGradient id={`${id}-sail`} x2="1" y2="1">
            <stop stopColor={family.color} stopOpacity=".7" />
            <stop offset="1" stopColor="#d7e4d5" stopOpacity=".18" />
          </linearGradient>
          <clipPath id={`${id}-hull`}>
            <path d={hull} />
          </clipPath>
          {state.planks.map(p => {
            const m = getPlank(p.modelId);
            return (
              <pattern
                key={p.instanceId}
                id={`${id}-${p.instanceId}`}
                width="28"
                height="44"
                patternUnits="userSpaceOnUse"
              >
                <rect width="28" height="44" fill={m.color} />
                <g
                  fill="none"
                  stroke="#fff"
                  strokeOpacity=".22"
                  strokeWidth="1"
                >
                  <PatternMark pattern={m.pattern} />
                </g>
              </pattern>
            );
          })}
        </defs>
        <rect width={width} height="405" rx="18" fill={`url(#${id}-sea)`} />
        {[0, 1, 2].map(i => (
          <path
            key={i}
            d={`M 0 ${332 + i * 20} q 80 -17 160 0 ${waveRepeats}`}
            fill="none"
            stroke={i === 0 ? "#72c4be" : "#27606a"}
            strokeOpacity=".4"
          />
        ))}
        <g
          style={{
            transform: `rotate(${tilt}deg)`,
            transformOrigin: `${width / 2}px 280px`,
          }}
          data-ship-hull
        >
          <path
            d={`M ${width / 2} 64 V 223`}
            stroke="#e0c591"
            strokeWidth="5"
          />
          <path
            d={`M ${width / 2 + 8} 70 Q ${width / 2 + 139} 121 ${width / 2 + 122} 190 H ${width / 2 + 8} Z`}
            fill={`url(#${id}-sail)`}
            stroke={family.color}
            strokeOpacity=".8"
          />
          <path
            d={`M ${width / 2 - 9} 103 Q ${width / 2 - 105} 145 ${width / 2 - 100} 194 H ${width / 2 - 9} Z`}
            fill={family.color}
            fillOpacity=".2"
            stroke={family.color}
            strokeOpacity=".4"
          />
          <path
            d={`M ${width / 2} 64 L ${width - 58} 212 M ${width / 2} 85 L 79 212`}
            fill="none"
            stroke="#dbcda4"
            strokeOpacity=".3"
          />
          <path
            d={hull}
            fill="#15262e"
            stroke={balance.stable ? "#dec085" : "#df6a65"}
            strokeWidth="3"
            data-hull-outline
          />
          <g clipPath={`url(#${id}-hull)`}>
            {state.planks.map((p, index) => {
              const m = getPlank(p.modelId);
              const x = 110 + Math.floor(index / 4) * tileWidth;
              const y = 219 + (index % 4) * 30;
              const chosen = p.instanceId === selected;
              const storm = state.storm?.targetId === p.instanceId;
              return (
                <g
                  key={p.instanceId}
                  onClick={() => onSelect?.(p.instanceId)}
                  style={{ cursor: onSelect ? "pointer" : "default" }}
                >
                  <title>{`${m.name} · ${m.ability}`}</title>
                  <rect
                    x={x + 1}
                    y={y}
                    width={tileWidth - 3}
                    height="27"
                    rx="3"
                    fill={`url(#${id}-${p.instanceId})`}
                    opacity={storm ? 0.45 : 1}
                    stroke={chosen ? "#fff" : storm ? "#ff695b" : "#06151b"}
                    strokeWidth={chosen ? 3 : 1}
                  />
                  {tileWidth > 85 && !compact && (
                    <text
                      x={x + 9}
                      y={y + 18}
                      fill="#071017"
                      fontFamily="monospace"
                      fontWeight="bold"
                      fontSize="10"
                      pointerEvents="none"
                    >
                      {m.name.slice(0, Math.floor(tileWidth / 7))}
                    </text>
                  )}
                </g>
              );
            })}
          </g>
          <text
            x={width / 2 + 36}
            y="160"
            fill="#f6e3ae"
            fontFamily="Georgia,serif"
            fontSize="30"
          >
            137
          </text>
          <path
            d={`M ${width / 2} 54 v -20 h 65 l -13 10 13 10 Z`}
            fill={family.color}
          />
        </g>
        {!compact && (
          <>
            <text
              x="28"
              y="33"
              fill="#adc4c9"
              fontFamily="monospace"
              fontSize="10"
              letterSpacing="2"
            >
              TÉZEUS / {family.name.toUpperCase()}
            </text>
            <text
              x={width - 25}
              y="386"
              textAnchor="end"
              fill="#89b6bb"
              fontFamily="monospace"
              fontSize="10"
            >
              {state.planks.length} DESZKA ·{" "}
              {balance.stable ? "STABIL / 137" : "SZÁRAZDOKK / JAVÍTANDÓ"}
            </text>
          </>
        )}
      </svg>
    </div>
  );
}
