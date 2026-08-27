"use client";

import { ImageRoleDescriptor } from "@/core/entities/ImageRole";
import { SessionState, TryOnSession } from "@/client/session/TryOnSession";
import { PrimaryButton } from "@/components/ui/Buttons";
import { PhotoSlot } from "@/components/ui/PhotoSlot";
import { ScreenHeading, ScreenLayout } from "@/components/ui/ScreenLayout";

const requirements = [
  "Дневной свет, без фильтров",
  "Человек в полный рост, взгляд прямо",
  "Вещь целиком, на однотонном фоне",
];

export function UploadScreen({ session, state }: { session: TryOnSession; state: SessionState }) {
  const roles = ImageRoleDescriptor.all();
  const busy = roles.some((role) => state.stages[role] !== null);
  const filled = roles.filter((role) => state.images[role] !== null).length;
  const ready = filled === roles.length && !busy;

  return (
    <ScreenLayout
      heading={
        <ScreenHeading
          title="Загрузи свои фото"
          subtitle="Ты в полный рост и вещь, которую примеряем. HEIC с айфона тоже подойдёт."
        />
      }
      footer={
        <PrimaryButton onClick={() => void session.start()} disabled={!ready}>
          {busy ? "Готовим фото…" : ready ? "Запустить примерку" : `Добавь фото · ${filled}/${roles.length}`}
        </PrimaryButton>
      }
    >
      <div className="flex flex-col gap-2.5">
        {roles.map((role, index) => (
          <PhotoSlot
            key={role}
            role={role}
            index={index}
            image={state.images[role]}
            stage={state.stages[role]}
            error={state.fieldErrors[role]}
            onPick={(file) => void session.attach(role, file)}
            onClear={() => session.detach(role)}
          />
        ))}
      </div>

      <h3
        className="mt-4 shrink-0 text-[13px] font-semibold uppercase tracking-[0.06em] text-muted animate-rise"
        style={{ animationDelay: "220ms" }}
      >
        Что важно
      </h3>
      <ul className="mt-2 flex flex-col gap-1.5">
        {requirements.map((requirement, index) => (
          <li
            key={requirement}
            className="flex items-center gap-2.5 rounded-[14px] border border-stroke bg-surface px-3 py-2.5 animate-rise"
            style={{ animationDelay: `${260 + index * 60}ms` }}
          >
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-canvas-warm">
              <svg viewBox="0 0 20 20" className="h-3 w-3 text-second" fill="none" aria-hidden>
                <path d="m4 10.5 4 4 8-9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
            <span className="text-[12.5px] leading-snug text-main">{requirement}</span>
          </li>
        ))}
      </ul>
    </ScreenLayout>
  );
}
