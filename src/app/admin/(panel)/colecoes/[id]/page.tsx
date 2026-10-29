import { notFound } from "next/navigation";
import { ConfirmActionButton } from "@/components/admin/form-controls";
import { CollectionForm } from "@/components/admin/simple-forms";
import { AdminLinkButton, AdminPageHeader } from "@/components/admin/ui";
import { deleteCollection } from "@/server/actions/admin/catalog";
import { requireAdminPage } from "@/server/auth-guard";
import { adminGetCollection } from "@/server/queries/admin";

// Admin pages read the session on every request; they are never prerendered.
export const instant = false;

export const metadata = { title: "Editar coleção" };

export default async function EditCollectionPage({ params }: PageProps<"/admin/colecoes/[id]">) {
  await requireAdminPage();
  const { id } = await params;
  const collection = await adminGetCollection(Number(id));
  if (!collection) notFound();

  return (
    <>
      <AdminPageHeader
        title={collection.name}
        back={{ href: "/admin/colecoes", label: "Coleções" }}
        actions={
          <>
            <AdminLinkButton
              href={`/colecoes/${collection.slug}`}
              target="_blank"
              variant="secondary"
            >
              Ver no site
            </AdminLinkButton>
            <ConfirmActionButton
              action={deleteCollection}
              fields={{ id: collection.id }}
              confirmMessage={`Excluir a coleção "${collection.name}"? Os produtos continuam no catálogo, sem coleção.`}
            >
              Excluir
            </ConfirmActionButton>
          </>
        }
      />
      <CollectionForm collection={collection} />
    </>
  );
}
