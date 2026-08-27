import { SessionProvider } from "@/client/react/SessionProvider";
import { TryOnFlow } from "@/components/TryOnFlow";
import { AppShell } from "@/components/ui/AppShell";

export default function Home() {
  return (
    <AppShell>
      <SessionProvider>
        <TryOnFlow />
      </SessionProvider>
    </AppShell>
  );
}
