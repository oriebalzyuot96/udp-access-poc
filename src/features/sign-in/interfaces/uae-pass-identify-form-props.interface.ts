import type { FormEvent } from 'react';

export interface UaePassIdentifyFormProps {
  value: string;
  onChange: (value: string) => void;
  error: string | null;
  onSubmit: (event: FormEvent) => void;
}
