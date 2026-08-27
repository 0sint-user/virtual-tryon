"use client";

import { useRef, type ChangeEvent } from "react";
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
  const busy = stage !== null;
  const openPicker = () => inputRef.current?.click();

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
        type="file"
        accept="image/*,.heic,.heif,.HEIC,.HEIF"
        className="sr-only"
        onChange={handleChange}
      />

      <div
        className={`card-surface flex items-center gap-3.5 p-3 transition-colors duration-200 ${
          error ? "border-danger/35" : image ? "border-second/30" : ""
        }`}
      >
        <button
          type="button"
          onClick={openPicker}
          disabled={busy}
          aria-label={`${ImageRoleDescriptor.label(role)}: выбрать фото`}
          className="relative flex aspect-[3/4] h-[clamp(72px,20vw,104px)] shrink-0 items-center justify-center overflow-hidden rounded-[16px] border border-stroke bg-canvas-warm"
        >
          {image ? (
            <img src={image.previewUrl} alt="" className="h-full w-full object-cover" />
          ) : (
            <RoleGlyph role={role} />
          )}
          {stage !== null && (
            <span className="absolute inset-0 flex items-center justify-center bg-surface/75">
              <span className="h-5 w-5 rounded-full border-2 border-stroke border-t-second animate-spin-slow" />
            </span>
          )}
        </button>

        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-1.5">
            <span className="display-title truncate text-[clamp(15px,4.4vw,18px)] leading-none">
              {ImageRoleDescriptor.label(role)}
            </span>
            {image && !busy && <CheckBadge />}
          </p>

          {stage !== null ? (
            <p className="mt-1.5 text-[12px] leading-snug text-second">{stageLabels[stage]}</p>
          ) : image ? (
            <SlotMeta image={image} />
          ) : (
            <p className="mt-1 text-[12px] leading-snug text-muted">{ImageRoleDescriptor.hint(role)}</p>
          )}

          <div className="mt-2 flex gap-1.5">
            {image && !busy ? (
              <>
                <SlotAction onClick={openPicker}>Заменить</SlotAction>
                <SlotAction onClick={onClear} tone="quiet">
                  Удалить
                </SlotAction>
              </>
            ) : (
              <SlotAction onClick={openPicker} tone="accent" disabled={busy}>
                {busy ? "Готовим…" : "Загрузить"}
              </SlotAction>
            )}
          </div>
        </div>
      </div>

      {error && (
        <div className="mt-1.5">
          <ErrorNotice message={error} />
        </div>
      )}
    </div>
  );
}

function SlotAction({
  children,
  onClick,
  tone = "neutral",
  disabled,
}: {
  children: React.ReactNode;
  onClick: () => void;
  tone?: "neutral" | "accent" | "quiet";
  disabled?: boolean;
}) {
  const palette =
    tone === "accent"
      ? "border-second/40 text-second"
      : tone === "quiet"
        ? "border-stroke text-muted"
        : "border-stroke text-main";
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`h-8 rounded-full border bg-surface px-3.5 text-[12px] font-semibold transition-colors active:bg-canvas-warm disabled:opacity-45 ${palette}`}
    >
      {children}
    </button>
  );
}

function CheckBadge() {
  return (
    <svg viewBox="0 0 20 20" className="h-4 w-4 shrink-0" aria-hidden>
      <circle cx="10" cy="10" r="9" fill="var(--color-success)" />
      <path d="m6 10.3 2.6 2.5L14 7.6" stroke="#fff" strokeWidth="1.9" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function SlotMeta({ image }: { image: PreparedImage }) {
  return (
    <span className="mt-1 flex flex-wrap items-center gap-1">
      <span className="rounded-full bg-canvas-warm px-1.5 py-0.5 text-[10px] font-medium tabular-nums text-muted">
        {image.dimensions.toString()}
      </span>
      <span className="rounded-full bg-canvas-warm px-1.5 py-0.5 text-[10px] font-medium tabular-nums text-muted">
        {image.originalSize.format()} → {image.size.format()}
      </span>
      {image.wasConverted && (
        <span className="rounded-full bg-second/12 px-1.5 py-0.5 text-[10px] font-semibold text-second">HEIC → JPEG</span>
      )}
    </span>
  );
}

function RoleGlyph({ role }: { role: ImageRole }) {
  if (role === ImageRole.Person) {
    return (
      <svg viewBox="0 0 32 32" className="h-7 w-7 text-faint" fill="none" aria-hidden>
        <circle cx="16" cy="8.5" r="4" stroke="currentColor" strokeWidth="1.5" />
        <path d="M9 15.5h14l-2 6h-10z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
        <path d="M12.5 21.5v7M19.5 21.5v7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 32 32" className="h-7 w-7 text-faint" fill="none" aria-hidden>
      <path
        d="M12 5.5 6.5 8.5l2 4.5 2-1v14h11v-14l2 1 2-4.5L20 5.5a4 4 0 0 1-8 0Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}
