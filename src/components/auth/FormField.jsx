import { useTranslation } from 'react-i18next';
import { localize } from '@/app/auth/authLogic';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/utils/utils';

/** Libellé + champ + message d'erreur (ou aide). `label`, `error` et `hint` peuvent être des clés de traduction. */
export default function FormField({ id, label, error, hint, multiline = false, ...inputProps }) {
  const { t } = useTranslation();
  const errorText = localize(t, error);
  const hintText = localize(t, hint);
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{localize(t, label)}</Label>
      {multiline ? (
        <textarea
          id={id}
          name={id}
          rows={7}
          aria-invalid={error ? 'true' : undefined}
          aria-describedby={describedBy}
          className={cn(
            'flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
            error && 'border-red-500',
          )}
          {...inputProps}
        />
      ) : (
        <Input
          id={id}
          name={id}
          aria-invalid={error ? 'true' : undefined}
          aria-describedby={describedBy}
          className={error ? 'border-red-500' : undefined}
          {...inputProps}
        />
      )}
      {error ? (
        <p id={`${id}-error`} className="text-xs text-red-600">
          {errorText}
        </p>
      ) : (
        hint && (
          <p id={`${id}-hint`} className="text-xs text-gray-500">
            {hintText}
          </p>
        )
      )}
    </div>
  );
}
