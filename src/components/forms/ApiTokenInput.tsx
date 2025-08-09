'use client';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { Clipboard, Eye, EyeOff } from 'lucide-react';
import * as React from 'react';

type ApiTokenInputProps = React.InputHTMLAttributes<HTMLInputElement> & {
  containerClassName?: string;
};

function setRef<T>(ref: React.Ref<T> | undefined, value: T) {
  if (!ref) return;
  if (typeof ref === 'function') {
    ref(value);
  } else {
    // @ts-expect-error - intentionally assigning to .current
    ref.current = value;
  }
}

const ApiTokenInput = React.forwardRef<HTMLInputElement, ApiTokenInputProps>(
  ({ className, containerClassName, onChange, name, ...props }, forwardedRef) => {
    const [show, setShow] = React.useState(false);
    const localRef = React.useRef<HTMLInputElement | null>(null);

    const mergedRef = React.useCallback(
      (node: HTMLInputElement | null) => {
        localRef.current = node;
        setRef(forwardedRef, node);
      },
      [forwardedRef],
    );

    const handlePaste = async () => {
      try {
        const text = await navigator.clipboard.readText();
        if (onChange) {
          // Inform react-hook-form
          onChange({ target: { value: text, name } } as unknown as React.ChangeEvent<HTMLInputElement>);
        }
        if (localRef.current) {
          localRef.current.value = text;
        }
      } catch {
        // ignore clipboard errors silently
      }
    };

    return (
      <div className={cn('relative', containerClassName)}>
        <Input
          ref={mergedRef}
          type={show ? 'text' : 'password'}
          className={cn('pr-20', className)}
          onChange={onChange}
          name={name}
          autoComplete="off"
          {...props}
        />
        <div className="absolute inset-y-0 right-2 flex items-center gap-1">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={handlePaste}
            className="h-7 w-7"
            aria-label="Colar do clipboard"
            title="Colar"
          >
            <Clipboard className="size-4" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => setShow((s) => !s)}
            className="h-7 w-7"
            aria-pressed={show}
            aria-label={show ? 'Ocultar valor' : 'Mostrar valor'}
            title={show ? 'Ocultar' : 'Mostrar'}
          >
            {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
          </Button>
        </div>
      </div>
    );
  },
);

ApiTokenInput.displayName = 'ApiTokenInput';

export default ApiTokenInput;
