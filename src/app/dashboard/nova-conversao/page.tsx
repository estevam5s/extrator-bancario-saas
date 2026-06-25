"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { authFetch } from "@/contexts/auth-context";

export default function NovaConversaoPage() {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [drag, setDrag] = useState(false);
  const [status, setStatus] = useState<"idle" | "uploading">("idle");
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);

  function pick(f: File | null) {
    if (!f) return;
    const ok = /\.(pdf|csv|ofx|txt)$/i.test(f.name);
    if (!ok) { setError("Formato não suportado. Use PDF, CSV ou OFX."); return; }
    setError(null); setFile(f);
  }

  async function convert() {
    if (!file) return;
    setStatus("uploading"); setError(null); setProgress(15);
    const fd = new FormData();
    fd.append("file", file);
    const tick = setInterval(() => setProgress((p) => Math.min(90, p + 8)), 400);
    try {
      const r = await authFetch("/api/convert", { method: "POST", body: fd });
      clearInterval(tick); setProgress(100);
      const d = await r.json();
      if (!r.ok) {
        setStatus("idle"); setProgress(0);
        setError(d.error || "Falha na conversão.");
        return;
      }
      router.push(`/dashboard/resultado?id=${d.conversion_id}`);
    } catch {
      clearInterval(tick); setStatus("idle"); setProgress(0);
      setError("Falha de conexão. Tente novamente.");
    }
  }

  return (
    <div className="mx-auto max-w-[760px]">
      <h1 className="text-[32px] font-medium tracking-[-0.32px]">Nova conversão</h1>
      <p className="mt-1 text-[15px] text-[#505a63]">Envie um extrato bancário e nós extraímos as transações.</p>

      {error && <p className="mt-6 rounded-xl border border-[#e23b4a]/20 bg-[#e23b4a]/10 px-4 py-3 text-sm text-[#e23b4a]">{error}</p>}

      <div
        onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => { e.preventDefault(); setDrag(false); pick(e.dataTransfer.files?.[0] || null); }}
        className={`mt-6 rounded-[28px] border-2 border-dashed bg-white p-12 text-center transition ${drag ? "border-[#494fdf] bg-[#494fdf]/5" : "border-[#e2e2e7]"}`}
      >
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#494fdf]/10">
          <svg viewBox="0 0 24 24" className="h-7 w-7 text-[#494fdf]" fill="none"><path d="M12 16V4m0 0 4 4m-4-4-4 4M5 20h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </div>
        {file ? (
          <>
            <p className="mt-5 text-[18px] font-medium text-[#191c1f]">{file.name}</p>
            <p className="mt-1 text-[14px] text-[#505a63]">{(file.size / 1024).toFixed(0)} KB · pronto para converter</p>
          </>
        ) : (
          <>
            <p className="mt-5 text-[20px] font-medium text-[#191c1f]">Arraste o extrato aqui</p>
            <p className="mt-2 text-[14px] text-[#505a63]">Formatos: PDF (texto), CSV, OFX. Bancos brasileiros suportados.</p>
          </>
        )}

        <input ref={inputRef} type="file" accept=".pdf,.csv,.ofx,.txt" className="hidden" onChange={(e) => pick(e.target.files?.[0] || null)} />

        {status === "uploading" ? (
          <div className="mx-auto mt-7 max-w-md">
            <div className="flex items-center justify-between text-[13px] text-[#505a63]">
              <span>Processando…</span><span className="font-medium text-[#494fdf]">{progress}%</span>
            </div>
            <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-[#f4f4f4]">
              <div className="h-full rounded-full bg-[#494fdf] transition-all" style={{ width: `${progress}%` }} />
            </div>
          </div>
        ) : (
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <button onClick={() => inputRef.current?.click()} className="rounded-full border border-[#191c1f] px-6 py-3 text-[14px] font-semibold text-[#191c1f] hover:bg-[#f4f4f4]">
              Escolher arquivo
            </button>
            {file && (
              <button onClick={convert} className="rounded-full bg-[#494fdf] px-7 py-3 text-[14px] font-semibold text-white hover:bg-[#3a40c4]">
                Converter extrato →
              </button>
            )}
          </div>
        )}
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        {[
          ["1. Envie", "PDF, CSV ou OFX do seu banco"],
          ["2. Extraímos", "Data, descrição, valor, saldo e tipo"],
          ["3. Exporte", "Excel, CSV, OFX ou QIF"],
        ].map(([t, d]) => (
          <div key={t} className="rounded-[20px] border border-[#e2e2e7] bg-white p-5">
            <p className="text-[15px] font-medium text-[#191c1f]">{t}</p>
            <p className="mt-1 text-[13px] text-[#505a63]">{d}</p>
          </div>
        ))}
      </div>

      <p className="mt-6 text-center text-[13px] text-[#505a63]">
        Seus arquivos são processados com segurança e isolados na sua conta. <Link href="/dashboard/assinatura" className="font-medium text-[#494fdf]">Ver limites do plano</Link>
      </p>
    </div>
  );
}
