"use client";

import { ImageRoleDescriptor } from "@/core/entities/ImageRole";
import { SessionState, TryOnSession } from "@/client/session/TryOnSession";
import { PrimaryButton } from "@/components/ui/Buttons";
import { PhotoSlot } from "@/components/ui/PhotoSlot";

export function UploadScreen({ session, state }: { session: TryOnSession; state: SessionState }) {
  const roles = ImageRoleDescriptor.all();
  const busy = roles.some((role) => state.stages[role] !== null);
  const filled = roles.filter((role) => state.images[role] !== null).length;

  return (
    <div className="flex flex-1 flex-col">
      <div className="flex-1">
        <h2 className="text-[28px] font-semibold leading-tight tracking-[-0.03em] animate-rise">Два фото — и готово</h2>
        <p className="mt-2 text-[15px] leading-relaxed text-ink-muted animate-rise" style={{ animationDelay: "60ms" }}>
          Снимок в полный рост и фотография вещи. Формат HEIC с айфона тоже подойдёт.
        </p>

        <div className="mt-6 flex flex-col gap-3">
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

        <ul className="mt-6 flex flex-col gap-2 animate-rise" style={{ animationDelay: "260ms" }}>
          {[
            "Снимайте при ровном свете, без сильных теней",
            "Вещь лучше видно на однотонном фоне",
            "Большие фото уменьшаются прямо в браузере",
          ].map((tip) => (
            <li key={tip} className="flex items-start gap-2.5 text-[13px] leading-snug text-ink-faint">
              <span className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-accent-soft" />
              {tip}
            </li>
          ))}
        </ul>
      </div>

      <div className="sticky bottom-0 mt-6 pt-3">
        <PrimaryButton onClick={() => void session.start()} disabled={filled < roles.length || busy}>
          {busy ? "Готовим фото…" : filled < roles.length ? `Добавьте фото · ${filled}/${roles.length}` : "Примерить"}
        </PrimaryButton>
      </div>
    </div>
  );
}
