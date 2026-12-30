"use client";

import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import dynamic from "next/dynamic";
import { useState } from "react";
import { checkList, type Result } from "@/lib/checkNumber";

const Scene = dynamic(() => import("./Scene"), { ssr: false });

const SAMPLE = `L17110MH1973PLC019786
U72900KA2015PTC082988
AAB-1234
U12345XX2030ABC123456
AAB1234`;

function Card({ r }: { r: Result }) {
  return (
    <motion.li
      layout
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.25 }}
      className={`rounded-2xl border bg-zinc-900/70 p-4 backdrop-blur ${r.valid ? "border-emerald-500/40" : "border-rose-500/40"}`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <code className="break-all font-mono text-sm text-zinc-100">{r.value}</code>
        <div className="flex gap-2 text-xs font-medium">
          <span className="rounded-full bg-zinc-800 px-2.5 py-1 text-zinc-300">{r.kind}</span>
          <span className={`rounded-full px-2.5 py-1 ${r.valid ? "bg-emerald-500/15 text-emerald-300" : "bg-rose-500/15 text-rose-300"}`}>
            {r.valid ? "Valid" : "Invalid"}
          </span>
        </div>
      </div>
      {r.details && (
        <dl className="mt-3 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
          {Object.entries(r.details).map(([k, v]) => (
            <div key={k}>
              <dt className="text-xs capitalize text-zinc-500">{k}</dt>
              <dd className="text-zinc-200">{v}</dd>
            </div>
          ))}
        </dl>
      )}
      {r.errors.map((e) => <p key={e} className="mt-2 text-sm text-rose-300">{e}</p>)}
      {r.warnings.map((w) => <p key={w} className="mt-2 text-sm text-amber-300">{w}</p>)}
    </motion.li>
  );
}

export default function Checker() {
  const [text, setText] = useState("");
  const results = checkList(text);
  const valid = results.filter((r) => r.valid).length;

  return (
    <MotionConfig reducedMotion="user">
      <div aria-hidden className="pointer-events-none fixed inset-0"><Scene /></div>
      <main className="relative mx-auto w-full max-w-3xl px-4 py-16">
        <motion.h1 initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} className="text-4xl font-semibold tracking-tight">
          CIN and LLP checker
        </motion.h1>
        <p className="mt-2 text-zinc-400">Paste company or LLP numbers, one per line or separated by commas.</p>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          aria-label="Company and LLP numbers"
          placeholder="L17110MH1973PLC019786"
          spellCheck={false}
          rows={7}
          className="mt-6 w-full rounded-2xl border border-zinc-800 bg-zinc-900/80 p-4 font-mono text-sm outline-none focus:border-emerald-500"
        />
        <div className="mt-3 flex items-center gap-4 text-sm">
          <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }} onClick={() => setText(SAMPLE)} className="rounded-full bg-emerald-500 px-4 py-2 font-medium text-zinc-950 hover:bg-emerald-400">Try a sample</motion.button>
          <button onClick={() => setText("")} className="text-zinc-400 hover:text-zinc-100">Clear</button>
          {results.length > 0 && (
            <p role="status" className="ml-auto text-zinc-400">{valid} valid, {results.length - valid} invalid</p>
          )}
        </div>
        <ul className="mt-6 space-y-3">
          <AnimatePresence>{results.map((r, i) => <Card key={i} r={r} />)}</AnimatePresence>
        </ul>
      </main>
    </MotionConfig>
  );
}
