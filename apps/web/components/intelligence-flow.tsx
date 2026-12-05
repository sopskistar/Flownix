"use client";

import Link from "next/link";
import { useId, useRef, useState, type KeyboardEvent } from "react";

export type IntelligenceStage = {
  id: string;
  label: string;
  title: string;
  detail: string;
  evidence: string;
  action: string;
  href: string;
};

const coordinates = [
  [60, 238],
  [133, 140],
  [230, 224],
  [330, 96],
  [416, 170],
  [500, 69],
  [574, 124],
] as const;
const grid =
  "M0 58h632M0 121h632M0 184h632M0 247h632M0 310h632M60 0v324M144 0v324M228 0v324M312 0v324M396 0v324M480 0v324M564 0v324";

export function IntelligenceFlow({ stages }: { stages: IntelligenceStage[] }) {
  const [selected, setSelected] = useState(0);
  const tabs = useRef<Array<HTMLButtonElement | null>>([]);
  const base = useId();

  function navigate(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const count = stages.length;
    const next =
      event.key === "ArrowRight"
        ? (index + 1) % count
        : event.key === "ArrowLeft"
          ? (index + count - 1) % count
          : event.key === "Home"
            ? 0
            : event.key === "End"
              ? count - 1
              : null;
    if (next === null) return;
    event.preventDefault();
    setSelected(next);
    tabs.current[next]?.focus();
  }

  return (
    <section className="intel-flow" aria-labelledby={`${base}-title`}>
      <header className="intel-flow-header">
        <h2 id={`${base}-title`}>The Intelligence Flow</h2>
        <span>PIEVERSE · Historical case</span>
      </header>
      <div className="intel-flow-map">
        <svg viewBox="0 0 632 324" aria-hidden="true" focusable="false">
          <defs>
            <radialGradient id={`${base}-field`} cx="56%" cy="48%" r="62%">
              <stop offset="0" stopColor="currentColor" stopOpacity=".1" />
              <stop offset="1" stopColor="currentColor" stopOpacity="0" />
            </radialGradient>
            <pattern
              id={`${base}-dots`}
              width="14"
              height="14"
              patternUnits="userSpaceOnUse"
            >
              <circle
                cx="1"
                cy="1"
                r=".7"
                fill="currentColor"
                fillOpacity=".19"
              />
            </pattern>
          </defs>
          <path d="M0 0h632v324H0z" fill={`url(#${base}-field)`} />
          <path d="M0 0h632v324H0z" fill={`url(#${base}-dots)`} />
          <path className="intel-flow-guides" d={grid} />
          <path
            className="intel-flow-context"
            d="M17 282Q71 285 103 216T228 196T374 112T563 87L617 53 M17 216Q118 264 182 135T339 133T485 119T617 142 M28 186Q155 74 223 121T353 200T492 179T614 99"
          />
          <path
            className="intel-flow-guides"
            d="M16 26h18m-18 0v18M616 26h-18m18 0v18M16 298h18m-18 0v-18M616 298h-18m18 0v-18"
          />
          {stages.slice(1).map((stage, index) => {
            const [x, y] = coordinates[index];
            const [nextX, nextY] = coordinates[index + 1];
            const center = (x + nextX) / 2;
            return (
              <path
                key={stage.id}
                className={
                  index < selected
                    ? "intel-flow-route is-traced"
                    : "intel-flow-route"
                }
                d={`M${x} ${y}C${center} ${y} ${center} ${nextY} ${nextX} ${nextY}`}
              />
            );
          })}
          {stages.map((stage, index) => (
            <g
              key={stage.id}
              className="intel-flow-node"
              data-state={
                index === selected
                  ? "selected"
                  : index < selected
                    ? "traced"
                    : "ahead"
              }
              transform={`translate(${coordinates[index].join(" ")})`}
              onClick={() => setSelected(index)}
            >
              {index === selected && (
                <circle className="intel-flow-signal" key={stage.id} r="24" />
              )}
              <circle className="intel-flow-node-hit" r="28" />
              <circle className="intel-flow-node-ring" r="13" />
              <path
                d={stage.id === "proof" ? "M-5 0l3 3 7-7" : "M-3 0h6M0-3v6"}
              />
            </g>
          ))}
        </svg>
        <p>Illustrated research path · selected evidence below</p>
      </div>
      <div
        className="intel-flow-tabs"
        role="tablist"
        aria-label="Research stages"
      >
        {stages.map((stage, index) => (
          <button
            key={stage.id}
            ref={(tab) => {
              tabs.current[index] = tab;
            }}
            type="button"
            role="tab"
            id={`${base}-tab-${stage.id}`}
            aria-controls={`${base}-panel-${stage.id}`}
            aria-selected={selected === index}
            tabIndex={selected === index ? 0 : -1}
            onClick={() => setSelected(index)}
            onKeyDown={(event) => navigate(event, index)}
          >
            {stage.label}
          </button>
        ))}
      </div>
      {stages.map((stage, index) => (
        <div
          key={stage.id}
          className="intel-flow-panel"
          id={`${base}-panel-${stage.id}`}
          role="tabpanel"
          aria-labelledby={`${base}-tab-${stage.id}`}
          tabIndex={0}
          hidden={selected !== index}
        >
          <div>
            <h3>{stage.title}</h3>
            <p>{stage.detail}</p>
          </div>
          <div className="intel-flow-source">
            <span>{stage.evidence}</span>
            <Link href={stage.href} prefetch={false}>
              {stage.action} <span aria-hidden="true">↗</span>
            </Link>
          </div>
        </div>
      ))}
    </section>
  );
}
