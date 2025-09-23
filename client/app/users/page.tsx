import { fetchUsers } from "@/lib/api";
import { toInt } from "@/lib/utils";
import UserTable from "./UserTable";

export const dynamic = "force-dynamic";

type PageProps = {
  searchParams: Record<string, string | string[] | undefined>;
};

async function UsersSSR({ searchParams }: PageProps) {
  const page = toInt(searchParams.page, 1);
  const limit = toInt(searchParams.limit, 10);
  const q = typeof searchParams.q === "string" ? searchParams.q : undefined;
  const estado =
    typeof searchParams.estado === "string"
      ? (searchParams.estado as "ACTIVO" | "INACTIVO")
      : undefined;

  const { data, total } = await fetchUsers({ page, limit, q, estado });

  return (
    <UserTable
      initialData={data}
      total={total}
      initialPage={page}
      initialLimit={limit}
      initialQ={q}
      initialEstado={estado}
    />
  );
}

export default function Page({ searchParams }: PageProps) {
  return <UsersSSR searchParams={searchParams} />;
}
