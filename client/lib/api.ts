import { ApiUser, Paginated, User, Estado } from "./types";

function getApiBase(): string {
  const url = process.env.API_BASE_URL;
  if (!url) throw new Error("Falta API_BASE_URL en .env.local");
  return url;
}

function getSector(): number {
  const raw = process.env.SECTOR;
  if (!raw) throw new Error("Falta SECTOR en .env.local");
  const n = Number(raw);
  if (!Number.isFinite(n)) throw new Error("SECTOR inválido, debe ser número");
  return n;
}

function canonEstado(v: unknown): Estado {
  const s = String(v ?? "").trim().toUpperCase();
  return s === "ACTIVO" ? "ACTIVO" : "INACTIVO";
}

function pickUsername(row: ApiUser): string {
  return String(
    row.usuario ?? row.username ?? row.nombre ?? row.name ?? row.id ?? ""
  );
}

type NextFetchOptions = RequestInit & {
  next?: { revalidate?: number; tags?: readonly string[] };
};

export async function fetchUsers(params: {
  page: number;
  limit: number;
  q?: string;
  estado?: Estado;
}): Promise<Paginated<User>> {
  const BASE_URL = getApiBase();
  const sector = getSector();

  const qs = new URLSearchParams({
    sector: String(sector),
    _page: String(params.page),
    _limit: String(params.limit),
  });
  if (params.q) qs.set("q", params.q);
  if (params.estado) {
    const like =
      params.estado === "ACTIVO"
        ? "^(ACTIVO|HABILITADO)$"
        : "^(INACTIVO|DESHABILITADO)$";
    qs.set("estado_like", like);
  }

  const url = `${BASE_URL}?${qs.toString()}`;
  const fetchOpts: NextFetchOptions = { cache: "no-store", next: { tags: ["users"] as const } };

  const res = await fetch(url, fetchOpts);
  if (!res.ok) throw new Error("No se pudo obtener la lista de usuarios");

  const total = Number(res.headers.get("X-Total-Count") ?? "0");
  const rawUnknown = (await res.json()) as unknown;

  if (!Array.isArray(rawUnknown)) {
    throw new Error("La API no devolvió una lista");
  }

  const data: User[] = (rawUnknown as ApiUser[]).map((r) => ({
    id: String(r.id),
    username: pickUsername(r),
    estado: canonEstado(r.estado),
    sector: Number(r.sector ?? sector),
  }));

  return { data, total, page: params.page, limit: params.limit };
}

export async function createUser(payload: {
  username: string;
  estado: Estado;
}): Promise<User> {
  const BASE_URL = getApiBase();
  const sector = getSector();

  const check = await fetch(
    `${BASE_URL}?sector=${sector}&usuario=${encodeURIComponent(payload.username)}`,
    { cache: "no-store" }
  );
  const already = (await check.json()) as unknown;
  if (Array.isArray(already) && already.length > 0) {
    throw new Error("El nombre de usuario ya existe");
  }

  const body = {
    usuario: payload.username,         
    estado: canonEstado(payload.estado), 
    sector,
  };

  const res = await fetch(BASE_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error("No se pudo crear el usuario");

  const created = (await res.json()) as ApiUser;
  return {
    id: String(created.id),
    username: pickUsername(created),
    estado: canonEstado(created.estado),
    sector: Number(created.sector ?? sector),
  };
}

export async function updateUser(
  id: string,
  payload: Partial<Pick<User, "username" | "estado">>
): Promise<User> {
  const BASE_URL = getApiBase();

  const body: Record<string, unknown> = {};
  if (payload.username !== undefined) body.usuario = payload.username; 
  if (payload.estado !== undefined) body.estado = canonEstado(payload.estado);

  const res = await fetch(`${BASE_URL}/${encodeURIComponent(id)}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error("No se pudo actualizar el usuario");

  const updated = (await res.json()) as ApiUser;
  return {
    id: String(updated.id),
    username: pickUsername(updated),
    estado: canonEstado(updated.estado),
    sector: Number(updated.sector ?? 0),
  };
}

export async function deleteUser(id: string): Promise<void> {
  const BASE_URL = getApiBase();
  const res = await fetch(`${BASE_URL}/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
  if (!res.ok) throw new Error("No se pudo eliminar el usuario");
}
