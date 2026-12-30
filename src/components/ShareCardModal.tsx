"use client";

import { useEffect, useRef, useState } from "react";
import { BOSSES } from "@/lib/bosses";
import type { PartyMember, RaidState } from "@/lib/types";
import { Check, Copy, Download, X } from "lucide-react";

interface ShareCardModalProps {
  raid: RaidState;
  mvp: PartyMember | undefined;
  highestHit: number;
  bossTaunt: string;
  copied: boolean;
  onCopyInvite: () => void;
  onClose: () => void;
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(" ");
  const lines: string[] = [];
  let current = "";

  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);
  return lines;
}

export function ShareCardModal({
  raid,
  mvp,
  highestHit,
  bossTaunt,
  copied,
  onCopyInvite,
  onClose,
}: ShareCardModalProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [rendering, setRendering] = useState(true);
  const boss = BOSSES[raid.bossSlug];

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  useEffect(() => {
    let cancelled = false;

    async function drawCard() {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const W = 1200;
      const H = 630;
      canvas.width = W;
      canvas.height = H;

      setRendering(true);

      const [bgImg, bossImg] = await Promise.all([
        loadImage("/arena/gym_dungeon.jpg"),
        loadImage(boss.spritePath),
      ]);

      if (cancelled) return;

      ctx.fillStyle = "#110f14";
      ctx.fillRect(0, 0, W, H);
      if (bgImg) {
        const scale = Math.max(W / bgImg.width, H / bgImg.height);
        const sw = bgImg.width * scale;
        const sh = bgImg.height * scale;
        ctx.drawImage(bgImg, (W - sw) / 2, (H - sh) / 2, sw, sh);
      }

      const grad = ctx.createLinearGradient(0, 0, W, H);
      grad.addColorStop(0, "rgba(17, 15, 20, 0.94)");
      grad.addColorStop(0.55, "rgba(17, 15, 20, 0.72)");
      grad.addColorStop(1, "rgba(17, 15, 20, 0.85)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);

      // Subtle warm frame
      ctx.strokeStyle = "rgba(244, 239, 230, 0.16)";
      ctx.lineWidth = 4;
      ctx.strokeRect(24, 24, W - 48, H - 48);

      if (bossImg) {
        ctx.save();
        ctx.fillStyle = "rgba(0,0,0,0.58)";
        ctx.beginPath();
        ctx.ellipse(905, 502, 145, 22, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.imageSmoothingEnabled = false;
        const maxW = 380;
        const maxH = 380;
        const fit = Math.min(maxW / bossImg.width, maxH / bossImg.height);
        const bw = bossImg.width * fit;
        const bh = bossImg.height * fit;
        ctx.drawImage(bossImg, 905 - bw / 2, 492 - bh, bw, bh);
        ctx.restore();
      }

      ctx.textAlign = "left";
      ctx.fillStyle = "#e5a93c";
      ctx.font = "bold 20px 'Press Start 2P', monospace";
      ctx.fillText("HEVY RAID", 68, 92);

      ctx.fillStyle = "#9e96a8";
      ctx.font = "500 20px system-ui, sans-serif";
      ctx.fillText(raid.partyName, 68, 128);

      ctx.fillStyle = "#f4efe6";
      ctx.font = "bold 34px 'Press Start 2P', monospace";
      const nameLines = wrapText(ctx, boss.name, 620);
      nameLines.slice(0, 2).forEach((line, i) => {
        ctx.fillText(line, 68, 184 + i * 44);
      });
      const afterNameY = 184 + Math.min(2, nameLines.length) * 44;

      ctx.fillStyle = "#d6cfc4";
      ctx.font = "500 22px system-ui, sans-serif";
      ctx.fillText(boss.title, 68, afterNameY);

      const barX = 68;
      const barY = afterNameY + 52;
      const barW = 540;
      const barH = 26;
      const pct = Math.max(0, Math.min(1, raid.currentHp / Math.max(1, raid.maxHp)));

      ctx.fillStyle = "#d6cfc4";
      ctx.font = "500 18px system-ui, sans-serif";
      ctx.fillText(
        `Boss HP: ${raid.currentHp.toLocaleString()} / ${raid.maxHp.toLocaleString()}`,
        barX,
        barY - 12
      );

      ctx.fillStyle = "rgba(0,0,0,0.65)";
      ctx.fillRect(barX, barY, barW, barH);
      ctx.fillStyle = "#dc4c4c";
      ctx.fillRect(barX, barY, Math.max(0, barW * pct), barH);
      ctx.strokeStyle = "rgba(244,239,230,0.22)";
      ctx.lineWidth = 2;
      ctx.strokeRect(barX, barY, barW, barH);

      const cardY = barY + 54;
      ctx.fillStyle = "rgba(33, 29, 40, 0.9)";
      ctx.fillRect(barX, cardY, 260, 86);
      ctx.strokeStyle = "rgba(244,239,230,0.12)";
      ctx.strokeRect(barX, cardY, 260, 86);

      ctx.fillStyle = "#9e96a8";
      ctx.font = "500 16px system-ui, sans-serif";
      ctx.fillText("Party MVP", barX + 18, cardY + 30);
      ctx.fillStyle = "#f4efe6";
      ctx.font = "bold 22px system-ui, sans-serif";
      ctx.fillText(
        mvp ? `${mvp.displayName} (${mvp.totalDamage.toLocaleString()})` : "—",
        barX + 18,
        cardY + 64,
        224
      );

      ctx.fillStyle = "rgba(33, 29, 40, 0.9)";
      ctx.fillRect(barX + 280, cardY, 260, 86);
      ctx.strokeStyle = "rgba(244,239,230,0.12)";
      ctx.strokeRect(barX + 280, cardY, 260, 86);

      ctx.fillStyle = "#9e96a8";
      ctx.font = "500 16px system-ui, sans-serif";
      ctx.fillText("Highest hit", barX + 298, cardY + 30);
      ctx.fillStyle = "#e5a93c";
      ctx.font = "bold 22px system-ui, sans-serif";
      ctx.fillText(`${highestHit.toLocaleString()} dmg`, barX + 298, cardY + 64, 224);

      const tauntY = cardY + 122;
      ctx.fillStyle = "#ded8ce";
      ctx.font = "italic 20px system-ui, sans-serif";
      const tauntLines = wrapText(ctx, `"${bossTaunt}"`, 540);
      tauntLines.slice(0, 2).forEach((line, i) => {
        ctx.fillText(line, barX, tauntY + i * 26);
      });

      ctx.fillStyle = "#e5a93c";
      ctx.fillRect(barX, 526, 300, 46);
      ctx.fillStyle = "#16131a";
      ctx.font = "bold 18px system-ui, sans-serif";
      ctx.fillText(`Join code: ${raid.inviteCode}`, barX + 22, 555);

      ctx.fillStyle = "#9e96a8";
      ctx.font = "500 16px system-ui, sans-serif";
      ctx.textAlign = "right";
      ctx.fillText("hevy-raid.vercel.app", W - 56, 555);

      setRendering(false);
    }

    void drawCard();
    return () => {
      cancelled = true;
    };
  }, [raid, boss, mvp, highestHit, bossTaunt]);

  function handleDownloadPng() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const url = canvas.toDataURL("image/png");
    const a = document.createElement("a");
    a.href = url;
    a.download = `hevy-raid-${raid.bossSlug}.png`;
    a.click();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Share card"
    >
      <div className="surface-card w-full max-w-2xl p-4 shadow-2xl sm:p-5">
        <div className="mb-3 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-semibold text-[#f4efe6]">
              Share raid card
            </h3>
            <p className="text-xs text-[#9e96a8]">1200×630 PNG ready for Discord or Reddit</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="btn-secondary flex h-8 w-8 items-center justify-center text-[#c9c2d1]"
            aria-label="Close modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="relative overflow-hidden rounded-lg border border-[#f4efe6]/10 bg-[#110f14]">
          <canvas
            ref={canvasRef}
            width={1200}
            height={630}
            className="block h-auto w-full"
          />
          {rendering && (
            <div className="absolute inset-0 flex items-center justify-center bg-[#110f14]/75 text-sm text-[#e5a93c]">
              Rendering card…
            </div>
          )}
        </div>

        <div className="mt-4 flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={handleDownloadPng}
            disabled={rendering}
            className="btn-primary flex h-10 flex-1 items-center justify-center gap-2 px-4 text-sm disabled:opacity-50"
          >
            <Download className="h-4 w-4" />
            Download PNG
          </button>
          <button
            type="button"
            onClick={onCopyInvite}
            className="btn-secondary flex h-10 flex-1 items-center justify-center gap-2 px-4 text-sm"
          >
            {copied ? (
              <Check className="h-4 w-4 text-[#34b37a]" />
            ) : (
              <Copy className="h-4 w-4" />
            )}
            {copied ? "Invite copied" : "Copy invite link"}
          </button>
        </div>
      </div>
    </div>
  );
}
