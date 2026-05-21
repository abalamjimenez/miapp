import { LogoutButton } from "@/components/auth/logout-button";
import { Button } from "@/components/ui/button";
import { ROUTES } from "@/lib/routes";
import { createClient } from "@/lib/supabase/server";
import Link from "next/link";

export async function AuthButton() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const user = data?.claims;

  return user ? (
    <div className="flex items-center gap-4">
      <span className="hidden sm:inline text-muted-foreground">
        {user.email}
      </span>
      <LogoutButton />
    </div>
  ) : (
    <div className="flex gap-2">
      <Button asChild size="sm" variant="outline">
        <Link href={ROUTES.LOGIN}>Iniciar sesión</Link>
      </Button>
      <Button asChild size="sm" variant="default">
        <Link href={ROUTES.REGISTER}>Registrarme</Link>
      </Button>
    </div>
  );
}
