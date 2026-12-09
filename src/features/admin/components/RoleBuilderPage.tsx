import { useParams, useSearchParams } from 'react-router';
import { RoleBuilderForm } from './RoleBuilderForm';

/** Wireframe B-13. Keyed by the role id, so opening another role (a new version) starts fresh. */
export function RoleBuilderPage() {
  const { id } = useParams();
  const [params] = useSearchParams();
  return <RoleBuilderForm key={`${id ?? 'new'}-${params.get('template') ?? ''}`} />;
}

