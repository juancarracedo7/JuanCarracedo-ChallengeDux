"use client";

import { useEffect, useState, useTransition } from "react";
import { Dialog } from "primereact/dialog";
import { InputText } from "primereact/inputtext";
import { Dropdown } from "primereact/dropdown";
import { Button } from "primereact/button";
import { createUserAction, updateUserAction } from "./actions";
import { Estado, User } from "@/lib/types";

interface Props {
  visible: boolean;
  user: User | null;
  onHide: () => void;
  onSuccess?: () => void;
}

export default function UserFormDialog({ visible, user, onHide, onSuccess }: Props) {
  const isEdit = !!user;
  const [username, setUsername] = useState("");
  const [estado, setEstado] = useState<Estado>("ACTIVO");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const FORM_ID = "user-form";

  useEffect(() => {
    if (user) {
      setUsername(user.username ?? "");
      setEstado((user.estado as Estado) ?? "ACTIVO");
    } else {
      setUsername("");
      setEstado("ACTIVO");
    }
    setError(null);
  }, [user, visible]);

  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);

    const trimmed = username.trim();
    if (!trimmed) {
      setError("El nombre de usuario es requerido");
      return;
    }

    const fd = new FormData();
    fd.set("username", trimmed);
    fd.set("estado", estado);
    if (isEdit) fd.set("id", String(user!.id));

    startTransition(async () => {
      try {
        if (isEdit) await updateUserAction(fd);
        else await createUserAction(fd);
        onSuccess?.();
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : "No se pudo guardar");
      }
    });
  };

  const footer = (
    <div className="flex justify-end gap-2">
      <Button label="Cancelar" severity="secondary" onClick={onHide} type="button" />
      <Button
        label={isEdit ? "Guardar" : "Crear"}
        type="submit"
        form={FORM_ID}
        loading={isPending}
      />
    </div>
  );

  return (
    <Dialog
      header={isEdit ? "Editar usuario" : "Nuevo usuario"}
      visible={visible}
      style={{ width: "32rem" }}
      onHide={onHide}
      footer={footer}
    >
      <form id={FORM_ID} onSubmit={submit} className="flex flex-column gap-3">
        <div className="flex flex-column gap-2">
          <label htmlFor="username" className="font-medium">Nombre de usuario</label>
          <InputText
            id="username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            autoFocus
          />
        </div>

        <div className="flex flex-column gap-2">
          <label htmlFor="estado" className="font-medium">Estado</label>
          <Dropdown
            id="estado"
            value={estado}
            onChange={(e) => setEstado(e.value as Estado)}
            options={[{ label: "ACTIVO", value: "ACTIVO" as Estado }, { label: "INACTIVO", value: "INACTIVO" as Estado }]}
          />
        </div>

        {error && <small className="p-error">{error}</small>}
      </form>
    </Dialog>
  );
}
