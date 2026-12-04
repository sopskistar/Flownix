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
        <svg viewBox="0 0 600 94" aria-hidden="true" focusable="false">
          <path
            className="intel-flow-guides"
            d="M0 20h600M0 74h600M50 0v94M150 0v94M250 0v94M350 0v94M450 0v94M550 0v94"
          />
          {stages.slice(1).map((stage, index) => {
            const x = 50 + index * 100;
            const bend = index % 2 === 0 ? 78 : 16;
            return (
              <path
                key={stage.id}
                className={
                  index < selected
                    ? "intel-flow-route is-traced"
                    : "intel-flow-route"
                }
                d={`M${x} 47c36 0 31 ${bend - 47} 50 ${bend - 47}s14 ${47 - bend} 50 ${47 - bend}`}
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
              transform={`translate(${50 + index * 100} 47)`}
            >
              {index === selected && (
                <circle className="intel-flow-signal" key={stage.id} r="15" />
              )}
              <circle className="intel-flow-node-ring" r="10" />
              <path d="M-3 0h6M0-3v6" />
            </g>
          ))}
        </svg>
        <p>Research sequence</p>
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
