import { notFound } from "next/navigation";
import { ConfirmActionButton } from "@/components/admin/form-controls";
import { StoreForm } from "@/components/admin/simple-forms";
import { AdminPageHeader } from "@/components/admin/ui";
import { deleteStore } from "@/server/actions/admin/content";
import { requireAdminPage } from "@/server/auth-guard";
import { adminGetStore } from "@/server/queries/admin";

// Admin pages read the session on every request; they are never prerendered.
export const instant = false;

export const metadata = { title: "Editar loja" };

export default async function EditStorePage({ params }: PageProps<"/admin/lojas/[id]">) {
  await requireAdminPage();
  const { id } = await params;
  const store = await adminGetStore(Number(id));
  if (!store) notFound();

  return (
    <>
      <AdminPageHeader
        title={store.name}
        back={{ href: "/admin/lojas", label: "Lojas" }}
        actions={
          <ConfirmActionButton
            action={deleteStore}
            fields={{ id: store.id }}
            confirmMessage={`Excluir a loja "${store.name}"?`}
          >
            Excluir
          </ConfirmActionButton>
        }
      />
      <StoreForm store={store} />
    </>
  );
}
