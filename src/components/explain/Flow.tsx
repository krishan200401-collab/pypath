import { cue } from "./cue";

export interface FlowNode {
  id: string;
  label: string;
  x: number; // centre, in a 320 x 180 stage
  y: number;
  at: number;
  tone?: "info" | "good" | "bad";
}
export interface FlowEdge {
  from: string;
  to: string;
  label?: string;
  at: number;
}

const FILL = { info: "#2a2440", good: "#173a30", bad: "#3d1d24" };
const STROKE = { info: "#a28bff", good: "#6ee7b7", bad: "#ff8c8c" };

/** A small flowchart: boxes and labelled arrows that appear at their cues. */
export function Flow({ nodes, edges }: { nodes: FlowNode[]; edges: FlowEdge[] }) {
  const byId = Object.fromEntries(nodes.map((n) => [n.id, n]));
  const W = 104;
  const H = 30;
  return (
    <svg viewBox="0 0 320 180" className="h-full max-h-full w-full max-w-[26rem]" aria-hidden>
      <defs>
        <marker id="flow-arrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M0 0l8 4-8 4z" fill="#c9bcff" />
        </marker>
      </defs>
      {edges.map((e) => {
        const a = byId[e.from];
        const b = byId[e.to];
        const down = Math.abs(b.y - a.y) > 20;
        const [x1, y1] = down ? [a.x, a.y + H / 2] : [a.x + (b.x > a.x ? W / 2 : -W / 2), a.y];
        const [x2, y2] = down ? [b.x, b.y - H / 2 - 2] : [b.x + (b.x > a.x ? -W / 2 - 2 : W / 2 + 2), b.y];
        return (
          <g key={e.from + e.to} className="ex-in" style={cue(e.at)}>
            <path d={`M${x1} ${y1}L${x2} ${y2}`} stroke="#c9bcff" strokeWidth="1.5" markerEnd="url(#flow-arrow)" />
            {e.label && (
              <text x={(x1 + x2) / 2 + (down ? (x2 < x1 - 4 ? -8 : 8) : 0)} y={(y1 + y2) / 2 - (down ? 2 : 5)} fontSize="11" fill="#c9bcff" textAnchor={down ? (x2 < x1 - 4 ? "end" : "start") : "middle"}>
                {e.label}
              </text>
            )}
          </g>
        );
      })}
      {nodes.map((n) => (
        <g key={n.id} className="ex-pop" style={cue(n.at, { transformOrigin: `${n.x}px ${n.y}px` })}>
          <rect x={n.x - W / 2} y={n.y - H / 2} width={W} height={H} rx="8" fill={FILL[n.tone ?? "info"]} stroke={STROKE[n.tone ?? "info"]} />
          <text x={n.x} y={n.y + 4} fontSize="11" fill="#eeeaf8" textAnchor="middle">
            {n.label}
          </text>
        </g>
      ))}
    </svg>
  );
}
