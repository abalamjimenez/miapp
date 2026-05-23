import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

type UserEmptyStateProps = {
  title?: string;
  description?: string;
};

export function UserEmptyState({
  title = "Sin usuarios",
  description = "No hay perfiles registrados o no tienes permiso para ver el listado. Ejecuta la migración 010-admin-users-list.sql si acabas de instalar el módulo.",
}: UserEmptyStateProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-muted-foreground">
          Los usuarios aparecen aquí cuando se registran o se crean en Supabase
          Auth con fila en <code className="text-xs">public.profiles</code>.
        </p>
      </CardContent>
    </Card>
  );
}
