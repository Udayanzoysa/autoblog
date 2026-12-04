import { EditorialQueue } from '@/components/admin/EditorialQueue';
import { editorialDraftId } from '@/lib/auth';

export default async function EditorialPage({
  searchParams,
}: {
  searchParams: Promise<{ draft?: string | string[] }>;
}) {
  const { draft } = await searchParams;
  const draftId = editorialDraftId(typeof draft === 'string' ? draft : null);
  return (
    <EditorialQueue
      key={draftId ?? 'queue'}
      draftId={draftId}
      invalidLink={draft !== undefined && !draftId}
    />
  );
}
