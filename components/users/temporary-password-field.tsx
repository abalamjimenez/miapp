"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PASSWORD_MIN_LENGTH } from "@/lib/auth/validate-password";
import { generateTemporaryPassword } from "@/lib/users/generate-temporary-password";
import { Check, Copy } from "lucide-react";
import { useState } from "react";

type TemporaryPasswordFieldProps = {
  id: string;
  name: string;
  label?: string;
  value: string;
  onChange: (value: string) => void;
  helpText?: string;
};

export function TemporaryPasswordField({
  id,
  name,
  label = "Contraseña temporal",
  value,
  onChange,
  helpText,
}: TemporaryPasswordFieldProps) {
  const [copied, setCopied] = useState(false);

  function handleGenerate() {
    onChange(generateTemporaryPassword());
    setCopied(false);
  }

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="grid gap-2">
      <Label htmlFor={id}>{label}</Label>
      <div className="flex flex-wrap gap-2">
        <Input
          id={id}
          name={name}
          type="text"
          required
          minLength={PASSWORD_MIN_LENGTH}
          autoComplete="new-password"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="font-mono flex-1 min-w-[200px]"
        />
        <Button type="button" variant="outline" size="sm" onClick={handleGenerate}>
          Generar
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="gap-1.5"
          onClick={handleCopy}
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5" />
              Copiado
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" />
              Copiar
            </>
          )}
        </Button>
      </div>
      {helpText ? (
        <p className="text-xs text-muted-foreground">{helpText}</p>
      ) : null}
    </div>
  );
}
