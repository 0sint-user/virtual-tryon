"use client";

import { useRef, type ChangeEvent } from "react";
import { PreparationStage } from "@/client/imaging/ImagePreparationPipeline";
import { PreparedImage } from "@/client/imaging/PreparedImage";
import { ImageRole, ImageRoleDescriptor } from "@/core/entities/ImageRole";
import { AccentOutlineButton, OutlineButton } from "./Buttons";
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

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (file) {
      onPick(file);
    }
  };

  return (
    <div className="animate-rise" style={{ animationDelay: `${index * 80}ms` }}>
      <input
        ref={inputRef}
        type="file"
        accept="image/*,.heic,.heif,.HEIC,.HEIF"
        className="sr-only"
        onChange={handleChange}
      />

      <div className="card-surface overflow-hidden p-4">
        <div className="flex items-center gap-3">
          <span className="display-title text-[19px] leading-none">{ImageRoleDescriptor.label(role)}</span>
          {image && !busy && (
            <svg viewBox="0 0 20 20" className="h-[18px] w-[18px]" aria-hidden>
              <circle cx="10" cy="10" r="9" fill="var(--color-success)" />
              <path d="m6 10.3 2.6 2.5L14 7.6" stroke="#fff" strokeWidth="1.8" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          )}
        </div>

        <div className="mt-3 flex items-center gap-3.5">
          <SlotThumbnail role={role} image={image} busy={busy} />
          <div className="min-w-0 flex-1">
            {busy ? (
              <p className="flex items-center gap-2 text-[13px] text-second">
                <span className="h-3.5 w-3.5 shrink-0 rounded-full border-2 border-stroke border-t-second animate-spin-slow" />
                {stageLabels[stage!]}
              </p>
            ) : image ? (
              <SlotMeta image={image} />
            ) : (
              <p className="text-[13px] leading-snug text-muted">{ImageRoleDescriptor.hint(role)}</p>
            )}
          </div>
        </div>

        <div className="mt-3.5 flex gap-2">
          {image && !busy ? (
            <>
              <OutlineButton onClick={() => inputRef.current?.click()}>Заменить</OutlineButton>
              <OutlineButton onClick={onClear}>Удалить</OutlineButton>
            </>
          ) : (
            <AccentOutlineButton onClick={() => inputRef.current?.click()} disabled={busy}>
              {busy ? "Готовим…" : "Загрузить фото"}
            </AccentOutlineButton>
          )}
        </div>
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
    <span className="relative flex h-[76px] w-[76px] shrink-0 items-center justify-center overflow-hidden rounded-[16px] border border-stroke bg-canvas-warm">
      {image ? (
        <img src={image.previewUrl} alt="" className="h-full w-full object-cover" />
      ) : (
        <RoleGlyph role={role} />
      )}
      {busy && <span className="absolute inset-0 bg-surface/70" />}
    </span>
  );
}

function SlotMeta({ image }: { image: PreparedImage }) {
  return (
    <span className="flex flex-wrap items-center gap-1.5">
      <span className="rounded-full bg-canvas-warm px-2 py-0.5 text-[11px] font-medium tabular-nums text-muted">
        {image.dimensions.toString()}
      </span>
      <span className="rounded-full bg-canvas-warm px-2 py-0.5 text-[11px] font-medium tabular-nums text-muted">
        {image.originalSize.format()} → {image.size.format()}
      </span>
      {image.wasConverted && (
        <span className="rounded-full bg-second/12 px-2 py-0.5 text-[11px] font-semibold text-second">HEIC → JPEG</span>
      )}
    </span>
  );
}

function RoleGlyph({ role }: { role: ImageRole }) {
  if (role === ImageRole.Person) {
    return (
      <svg viewBox="0 0 32 32" className="h-8 w-8 text-faint" fill="none" aria-hidden>
        <circle cx="16" cy="8.5" r="4" stroke="currentColor" strokeWidth="1.5" />
        <path d="M9 15.5h14l-2 6h-10z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
        <path d="M12.5 21.5v7M19.5 21.5v7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 32 32" className="h-8 w-8 text-faint" fill="none" aria-hidden>
      <path
        d="M12 5.5 6.5 8.5l2 4.5 2-1v14h11v-14l2 1 2-4.5L20 5.5a4 4 0 0 1-8 0Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}
