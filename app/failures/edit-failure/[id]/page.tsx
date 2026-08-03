import { MOCK_FALLAS } from "@/types";
import { FailureForm } from "@/features/failures/components";

export default async function EditFailurePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const data = MOCK_FALLAS.find((f) => f.id === id);

  if (!data) {
    return <div className="p-8">Falla no encontrada</div>;
  }

  return (
    <div className="p-8 bg-fondo min-h-screen">
      <FailureForm initialData={data} isEditing={true} />
    </div>
  );
}
