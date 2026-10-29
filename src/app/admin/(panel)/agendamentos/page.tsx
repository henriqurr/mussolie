import Link from "next/link";
import { AutoSubmitSelect, ConfirmActionButton } from "@/components/admin/form-controls";
import { APPOINTMENT_STATUS, toOptions } from "@/components/admin/status";
import { StatusTabs } from "@/components/admin/status-tabs";
import { AdminPageHeader, EmptyState, Table, Td, Th } from "@/components/admin/ui";
import { formatDateTime } from "@/lib/format";
import { deleteAppointment, updateAppointmentStatus } from "@/server/actions/admin/inbox";
import { requireAdminPage } from "@/server/auth-guard";
import { adminListAppointments, adminStoreOptions } from "@/server/queries/admin";

// Admin pages read the session on every request; they are never prerendered.
export const instant = false;

export const metadata = { title: "Agendamentos" };

export default async function AppointmentsPage({ searchParams }: PageProps<"/admin/agendamentos">) {
  await requireAdminPage();
  const { status } = await searchParams;
  const current = typeof status === "string" ? status : "";
  const [rows, stores] = await Promise.all([adminListAppointments(current), adminStoreOptions()]);
  const storeName = new Map(stores.map((s) => [s.id, s.name]));

  return (
    <>
      <AdminPageHeader
        title="Agendamentos"
        description="Pedidos de visita privada feitos pelo site."
      />
      <StatusTabs
        base="/admin/agendamentos"
        current={current}
        options={toOptions(APPOINTMENT_STATUS)}
      />
      {rows.length ? (
        <Table>
          <thead>
            <tr>
              <Th>Cliente</Th>
              <Th>Data desejada</Th>
              <Th>Local e peça</Th>
              <Th>Mensagem</Th>
              <Th>Status</Th>
              <Th />
            </tr>
          </thead>
          <tbody>
            {rows.map((a) => (
              <tr key={a.id} className="align-top">
                <Td>
                  <p className="font-medium">{a.name}</p>
                  <a
                    href={`mailto:${a.email}`}
                    className="block text-xs text-fg-muted hover:text-fg"
                  >
                    {a.email}
                  </a>
                  <a
                    href={`https://wa.me/${a.phone.replace(/\D/g, "")}`}
                    target="_blank"
                    rel="noreferrer"
                    className="block text-xs text-fg-muted hover:text-fg"
                  >
                    {a.phone}
                  </a>
                  <p className="mt-1 text-[11px] text-fg-muted">
                    Recebido em {formatDateTime(a.createdAt)}
                  </p>
                </Td>
                <Td>
                  {a.preferredDate.split("-").reverse().join("/")}
                  {a.preferredTime ? (
                    <p className="text-xs text-fg-muted">{a.preferredTime}</p>
                  ) : null}
                </Td>
                <Td>
                  {a.storeId ? storeName.get(a.storeId) : "—"}
                  {a.productSlug ? (
                    <Link
                      href={`/produtos/${a.productSlug}`}
                      target="_blank"
                      className="block text-xs text-bordo hover:underline"
                    >
                      Ver peça
                    </Link>
                  ) : null}
                </Td>
                <Td className="max-w-xs text-xs text-fg-muted">{a.message}</Td>
                <Td>
                  <AutoSubmitSelect
                    action={updateAppointmentStatus}
                    name="status"
                    defaultValue={a.status}
                    hidden={{ id: a.id }}
                    options={toOptions(APPOINTMENT_STATUS)}
                  />
                </Td>
                <Td>
                  <ConfirmActionButton
                    action={deleteAppointment}
                    fields={{ id: a.id }}
                    confirmMessage="Excluir este agendamento?"
                  >
                    Excluir
                  </ConfirmActionButton>
                </Td>
              </tr>
            ))}
          </tbody>
        </Table>
      ) : (
        <EmptyState>Nenhum agendamento {current ? "com esse status" : "ainda"}.</EmptyState>
      )}
    </>
  );
}
