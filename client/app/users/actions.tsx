"use server";

import { revalidateTag } from "next/cache";
import { createUser, deleteUser, updateUser } from "@/lib/api";
import { Estado } from "@/lib/types";

export async function createUserAction(formData: FormData) {
  const username = String(formData.get("username") ?? "").trim();
  const estado = (String(formData.get("estado") ?? "ACTIVO").trim().toUpperCase() as Estado);
  if (!username) throw new Error("El nombre de usuario es requerido");

  await createUser({ username, estado });
  revalidateTag("users");
}

export async function updateUserAction(formData: FormData) {
  const id = String(formData.get("id") ?? "");
  if (!id) throw new Error("ID inválido");

  const payload: Partial<Pick<{ username: string; estado: Estado }, "username" | "estado">> = {};
  const u = formData.get("username");
  const e = formData.get("estado");
  if (u) payload.username = String(u).trim();
  if (e) payload.estado = String(e).trim().toUpperCase() as Estado;

  await updateUser(id, payload);
  revalidateTag("users");
}

export async function deleteUserAction(id: string) {
  await deleteUser(id);
  revalidateTag("users");
}
