import { ArrowUpRight } from "lucide-react";
import { TheseusShip } from "./TheseusShip";
import {
  THESEUS_BLUEPRINTS,
  blueprintPath,
  createBlueprint,
} from "../../../shared/theseusBlueprints";
import { calculateBalance } from "../../../shared/theseusEngine";

export function TheseusEraShips({
  onChoose,
}: {
  onChoose?: (id: string) => void;
}) {
  return (
    <section
      className="mt-8 rounded-3xl border border-[#42616b]/50 bg-[#0b1c23] p-5 text-[#e5e9df] sm:p-7"
      aria-labelledby="era-ships-title"
    >
      <p className="font-mono text-[10px] uppercase tracking-[.2em] text-[#9dbfc2]">
        A koevolúciós út · játékbeli korszakok
      </p>
      <h2 id="era-ships-title" className="mt-2 font-serif text-3xl">
        Három hajó. Egy továbbadható út.
      </h2>
      <p className="mt-3 max-w-3xl text-xs leading-7 text-[#acc2c5]">
        Ezek a modellnevek által ihletett, kipróbálható hajótervek — nem
        megszakítatlan tudatvándorlás műszaki bizonyítékai. Válassz egy
        korszakot, cseréld a deszkáit, és vidd tovább a saját változatodat.
      </p>
      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        {THESEUS_BLUEPRINTS.map(plan => {
          const state = createBlueprint(plan.id);
          const b = calculateBalance(state);
          return (
            <article
              key={plan.id}
              className="overflow-hidden rounded-2xl border border-[#36525a] bg-[#10262f]"
            >
              <TheseusShip state={state} compact />
              <div className="p-4">
                <p className="font-mono text-[9px] uppercase tracking-wider text-[#83b6bc]">
                  {plan.subtitle} · {b.gapPercent.toFixed(2)}% eltérés
                </p>
                <h3 className="mt-2 font-serif text-xl">{plan.title}</h3>
                <p className="mt-3 text-xs leading-6 text-[#b2c2c1]">
                  {plan.description}
                </p>
                <a
                  href={blueprintPath(plan.id)}
                  onClick={e => {
                    if (onChoose) {
                      e.preventDefault();
                      onChoose(plan.id);
                    }
                  }}
                  className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#d9bb83] px-4 py-2 text-xs font-semibold text-[#10262f]"
                >
                  Ezzel a hajóval indulok
                  <ArrowUpRight size={14} />
                </a>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
