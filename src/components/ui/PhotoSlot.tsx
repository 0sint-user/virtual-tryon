"use client";

import { useId, useRef, type ChangeEvent } from "react";
import { PreparationStage } from "@/client/imaging/ImagePreparationPipeline";
import { PreparedImage } from "@/client/imaging/PreparedImage";
import { ImageRole, ImageRoleDescriptor } from "@/core/entities/ImageRole";
import { ErrorNotice } from "./ErrorNotice";

const stageLabels: Record<PreparationStage, string> = {
  validating: "Проверяем файл",
  decoding: "Открываем фото",
  orienting: "Выравниваем поворот",
  compressing: "Сжимаем для отправки",
  done: "Готово",
};

interface PhotoSlotProps {
  role: ImageRole;
  index: number;
  image: PreparedImage | null;
  stage: PreparationStage | null;
  error: string | null;
  onPick: (file: File) => void;
  onClear: () => void;
}

export function PhotoSlot({ role, index, image, stage, error, onPick, onClear }: PhotoSlotProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const inputId = useId();
  const busy = stage !== null;

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (file) {
      onPick(file);
    }
  };

  return (
    <div className="animate-rise" style={{ animationDelay: `${index * 70}ms` }}>
      <input
        ref={inputRef}
        id={inputId}
        type="file"
        accept="image/*,.heic,.heif,.HEIC,.HEIF"
        className="sr-only"
        onChange={handleChange}
      />

      <div
        className={`surface-card relative overflow-hidden transition-all duration-300 ${
          error ? "border-danger/40" : image ? "border-accent/35" : ""
        }`}
      >
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={busy}
          aria-label={`${ImageRoleDescriptor.label(role)}: выбрать фото`}
          className="flex w-full items-center gap-4 p-3.5 text-left disabled:cursor-progress"
        >
          <SlotThumbnail role={role} image={image} busy={busy} />

          <span className="min-w-0 flex-1">
            <span className="block text-[15px] font-semibold tracking-[-0.01em] text-ink">
              {ImageRoleDescriptor.label(role)}
            </span>
            {busy ? (
              <span className="mt-1 flex items-center gap-2 text-[13px] text-accent-soft">
                <span className="h-3 w-3 shrink-0 rounded-full border-2 border-accent-soft/30 border-t-accent-soft animate-spin-slow" />
                {stageLabels[stage!]}
              </span>
            ) : image ? (
              <SlotMeta image={image} />
            ) : (
              <span className="mt-0.5 block text-[13px] leading-snug text-ink-muted">
                {ImageRoleDescriptor.hint(role)}
              </span>
            )}
          </span>

          {!image && !busy && (
            <span className="flex h-9 shrink-0 items-center rounded-full border border-hairline-strong px-4 text-[13px] font-medium text-ink">
              Выбрать
            </span>
          )}
        </button>

        {image && !busy && (
          <div className="flex items-center gap-1 border-t border-hairline px-3 py-1.5">
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="rounded-full px-3 py-1.5 text-[13px] font-medium text-ink-muted transition-colors hover:text-ink"
            >
              Заменить
            </button>
            <span className="h-3 w-px bg-hairline-strong" />
            <button
              type="button"
              onClick={onClear}
              className="rounded-full px-3 py-1.5 text-[13px] font-medium text-ink-muted transition-colors hover:text-danger"
            >
              Удалить
            </button>
          </div>
        )}
      </div>

      {error && (
        <div className="mt-2">
          <ErrorNotice message={error} />
        </div>
      )}
    </div>
  );
}

function SlotThumbnail({ role, image, busy }: { role: ImageRole; image: PreparedImage | null; busy: boolean }) {
  return (
    <span className="relative flex h-[74px] w-[74px] shrink-0 items-center justify-center overflow-hidden rounded-[var(--radius-slot)] border border-hairline bg-surface">
      {image ? (
        <img src={image.previewUrl} alt="" className="h-full w-full object-cover" />
      ) : (
        <RoleGlyph role={role} />
      )}
      {busy && <span className="absolute inset-0 bg-canvas/65 backdrop-blur-[2px]" />}
    </span>
  );
}

function SlotMeta({ image }: { image: PreparedImage }) {
  return (
    <span className="mt-1.5 flex flex-wrap items-center gap-1.5">
      <span className="rounded-full bg-white/8 px-2 py-0.5 text-[11px] font-medium text-ink-muted tabular-nums">
        {image.dimensions.toString()}
      </span>
      <span className="rounded-full bg-white/8 px-2 py-0.5 text-[11px] font-medium text-ink-muted tabular-nums">
        {image.originalSize.format()} → {image.size.format()}
      </span>
      {image.wasConverted && (
        <span className="rounded-full bg-accent/18 px-2 py-0.5 text-[11px] font-medium text-accent-soft">HEIC → JPEG</span>
      )}
    </span>
  );
}

function RoleGlyph({ role }: { role: ImageRole }) {
  if (role === ImageRole.Person) {
    return (
      <svg viewBox="0 0 32 32" className="h-8 w-8 text-ink-faint" fill="none" aria-hidden>
        <circle cx="16" cy="8.5" r="4" stroke="currentColor" strokeWidth="1.6" />
        <path d="M9 15.5h14l-2 6h-10z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M12.5 21.5v7M19.5 21.5v7" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 32 32" className="h-8 w-8 text-ink-faint" fill="none" aria-hidden>
      <path
        d="M12 5.5 6.5 8.5l2 4.5 2-1v14h11v-14l2 1 2-4.5L20 5.5a4 4 0 0 1-8 0Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
  );
}
