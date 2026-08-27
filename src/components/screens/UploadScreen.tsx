"use client";

import { ImageRoleDescriptor } from "@/core/entities/ImageRole";
import { SessionState, TryOnSession } from "@/client/session/TryOnSession";
import { PrimaryButton } from "@/components/ui/Buttons";
import { PhotoSlot } from "@/components/ui/PhotoSlot";

const requirements = [
  "Дневной свет и отсутствие фильтров",
  "Человек полностью в кадре, в полный рост",
  "Вещь целиком, на однотонном фоне",
  "Без сильных теней и бликов",
];

export function UploadScreen({ session, state }: { session: TryOnSession; state: SessionState }) {
  const roles = ImageRoleDescriptor.all();
  const busy = roles.some((role) => state.stages[role] !== null);
  const filled = roles.filter((role) => state.images[role] !== null).length;
  const ready = filled === roles.length && !busy;

  return (
    <div className="flex flex-1 flex-col">
      <div className="flex-1">
        <h2 className="display-title mt-1 text-center text-[32px] leading-none animate-rise">Загрузи свои фото</h2>
        <p
          className="mx-auto mt-3 max-w-[32ch] text-center text-[14px] leading-relaxed text-muted animate-rise"
          style={{ animationDelay: "60ms" }}
        >
          Нужны два снимка: ты в полный рост и вещь, которую примеряем. Формат HEIC с айфона тоже подойдёт.
        </p>

        <div className="mt-5 flex flex-col gap-3">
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

        <h3 className="mt-6 text-[15px] font-semibold text-main animate-rise" style={{ animationDelay: "240ms" }}>
          Что важно
        </h3>
        <ul className="mt-2.5 flex flex-col gap-2">
          {requirements.map((requirement, index) => (
            <li
              key={requirement}
              className="flex items-center gap-3 rounded-[16px] border border-stroke bg-surface px-3.5 py-3 animate-rise"
              style={{ animationDelay: `${280 + index * 60}ms` }}
            >
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-canvas-warm">
                <svg viewBox="0 0 20 20" className="h-3.5 w-3.5 text-second" fill="none" aria-hidden>
                  <path d="m4 10.5 4 4 8-9" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
              <span className="text-[13px] leading-snug text-main">{requirement}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="sticky bottom-0 mt-6 pt-3">
        <PrimaryButton onClick={() => void session.start()} disabled={!ready}>
          {busy ? "Готовим фото…" : ready ? "Запустить примерку" : `Добавь фото · ${filled}/${roles.length}`}
        </PrimaryButton>
      </div>
    </div>
  );
}
