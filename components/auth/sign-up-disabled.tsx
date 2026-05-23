import { AuthCardBrand } from "@/components/auth/auth-card-brand";
import { AccentLink } from "@/components/branding/brand-accent";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { ROUTES } from "@/lib/routes";

export function SignUpDisabled() {
  return (
    <Card>
      <CardHeader className="pb-2">
        <AuthCardBrand />
      </CardHeader>
      <CardContent className="space-y-4 text-center">
        <p className="text-sm text-muted-foreground leading-relaxed">
          El registro público está deshabilitado. Solicita acceso a un
          administrador.
        </p>
        <AccentLink href={ROUTES.LOGIN} className="text-sm font-medium">
          Ir a iniciar sesión
        </AccentLink>
      </CardContent>
    </Card>
  );
}
