"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { InputText } from "primereact/inputtext";
import { Dropdown, DropdownChangeEvent } from "primereact/dropdown";
import { Button } from "primereact/button";
import { Paginator, PaginatorPageChangeEvent } from "primereact/paginator";
import { Tag } from "primereact/tag";
import { IconField } from "primereact/iconfield";
import { InputIcon } from "primereact/inputicon";
import { Toast } from "primereact/toast";
import { ConfirmDialog, confirmDialog } from "primereact/confirmdialog";

import { User, Estado } from "@/lib/types";
import { deleteUserAction } from "./actions";
import UserFormDialog from "./UserFormDialog";

function useDebouncedValue<T>(value: T, delay = 350) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(id);
  }, [value, delay]);
  return debounced;
}


interface Props {
  initialData: User[];
  total: number;
  initialPage: number;
  initialLimit: number;
  initialQ?: string;
  initialEstado?: Estado;
}

export default function UserTable(props: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const toast = useRef<Toast>(null);

  const page = Number(searchParams.get("page") ?? props.initialPage);
  const limit = Number(searchParams.get("limit") ?? props.initialLimit);
  const first = (page - 1) * limit;

  const onPageChange = (e: PaginatorPageChangeEvent) => {
    const sp = new URLSearchParams(searchParams.toString());
    sp.set("page", String(e.page + 1));
    sp.set("limit", String(e.rows));
    startTransition(() => router.push(`${pathname}?${sp.toString()}`));
  };

  const qFromUrl = searchParams.get("q") ?? props.initialQ ?? "";
  const [search, setSearch] = useState<string>(qFromUrl);
  const debouncedQ = useDebouncedValue(search, 350);

  useEffect(() => {
    if ((searchParams.get("q") ?? "") === (debouncedQ ?? "")) return;
    const sp = new URLSearchParams(searchParams.toString());
    if (debouncedQ) sp.set("q", debouncedQ);
    else sp.delete("q");
    sp.set("page", "1");
    startTransition(() => {
      router.replace(`${pathname}?${sp.toString()}`);
    });
  }, [debouncedQ]);

  const estadoFromUrl =
    (searchParams.get("estado") as Estado | null) ?? props.initialEstado ?? null;

  const estadoOptions: { label: string; value: Estado }[] = [
    { label: "ACTIVO", value: "ACTIVO" },
    { label: "INACTIVO", value: "INACTIVO" },
  ];

  const onEstadoChange = (e: DropdownChangeEvent) => {
    const value = (e.value ?? null) as Estado | null;
    const sp = new URLSearchParams(searchParams.toString());
    if (value) sp.set("estado", value);
    else sp.delete("estado");
    sp.set("page", "1");
    startTransition(() => {
      router.replace(`${pathname}?${sp.toString()}`);
    });
  };

  const [showDialog, setShowDialog] = useState(false);
  const [editUser, setEditUser] = useState<User | null>(null);

  const openCreate = () => {
    setEditUser(null);
    setShowDialog(true);
  };
  const openEdit = (u: User) => {
    setEditUser(u);
    setShowDialog(true);
  };

  const confirmRemove = (u: User) => {
    confirmDialog({
      header: "Eliminar usuario",
      message: `¿Seguro que querés eliminar a “${u.username || u.id}”? Esta acción no se puede deshacer.`,
      icon: "pi pi-exclamation-triangle",
      acceptLabel: "Eliminar",
      rejectLabel: "Cancelar",
      acceptClassName: "p-button-danger",
      rejectClassName: "p-button-secondary p-button-outlined",
      accept: async () => {
        try {
          await deleteUserAction(u.id);
          toast.current?.show({
            severity: "success",
            summary: "Eliminado",
            detail: `Usuario ${u.username || u.id} eliminado`,
            life: 2500,
          });
          router.refresh();
        } catch (e) {
          toast.current?.show({
            severity: "error",
            summary: "Error",
            detail:
              e instanceof Error ? e.message : "No se pudo eliminar el usuario",
            life: 3000,
          });
        }
      },
    });
  };

  const header = (
    <div className="filters">
      <IconField iconPosition="left" className="search-input">
        <InputIcon className="pi pi-search" />
        <InputText
          aria-label="Buscar usuarios"
          placeholder="Buscar"
          value={search}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
            setSearch(e.target.value)
          }
          autoComplete="off"
        />
      </IconField>

      <Dropdown
        id="estado"
        value={estadoFromUrl}
        onChange={onEstadoChange}
        options={estadoOptions}
        optionLabel="label"
        optionValue="value"
        placeholder="Seleccionar estado"
        showClear
      />

      <div className="right-actions">
        <Button label="Nuevo Usuario" icon="pi pi-plus" onClick={openCreate} />
      </div>
    </div>
  );

  const estadoBody = (row: User) => {
    const isActivo = String(row.estado).toUpperCase() === "ACTIVO";
    return (
      <Tag
        value={isActivo ? "ACTIVO" : "INACTIVO"}
        severity={isActivo ? "success" : "danger"}
      />
    );
  };

  const usernameBody = (row: User) => (
    <button className="table-link" onClick={() => openEdit(row)}>
      {row.username?.trim() ? row.username : row.id}
    </button>
  );

  const actionsBody = (row: User) => (
    <div className="flex gap-2">
      <Button
        icon="pi pi-pencil"
        rounded
        text
        aria-label="Editar"
        onClick={() => openEdit(row)}
      />
      <Button
        icon="pi pi-trash"
        rounded
        text
        severity="danger"
        aria-label="Eliminar"
        onClick={() => confirmRemove(row)}
      />
    </div>
  );

  return (
    <div className="card">
      <Toast ref={toast} />
      <ConfirmDialog />

      <div className="flex align-items-center justify-content-between mb-3">
        <h2 className="m-0">Usuarios</h2>
      </div>

      <DataTable
        value={props.initialData}
        header={header}
        emptyMessage="No hay usuarios"
        rowHover
        tableStyle={{ minWidth: "48rem" }}
        loading={isPending}
        loadingIcon={<i className="pi pi-spinner pi-spin text-2xl" />}
      >
        <Column field="id" header="ID" sortable style={{ width: "10rem" }} />
        <Column field="username" header="Usuario" body={usernameBody} sortable />
        <Column
          field="estado"
          header="Estado"
          body={estadoBody}
          sortable
          style={{ width: "12rem" }}
        />
        <Column field="sector" header="Sector" sortable style={{ width: "10rem" }} />
        <Column header="Acciones" body={actionsBody} style={{ width: "8rem" }} />
      </DataTable>

      <div className="mt-3">
        <Paginator
          first={first}
          rows={limit}
          totalRecords={props.total}
          onPageChange={onPageChange}
          rowsPerPageOptions={[5, 10, 20, 50]}
        />
      </div>

      <UserFormDialog
        visible={showDialog}
        user={editUser}
        onHide={() => setShowDialog(false)}
        onSuccess={() => {
          setShowDialog(false);
          router.refresh();
        }}
      />
    </div>
  );
}
