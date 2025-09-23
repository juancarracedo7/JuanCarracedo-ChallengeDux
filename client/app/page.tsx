import Link from "next/link";

export default function Home() {
  return (
    <main className="p-4">
      <h2>Inicio</h2>
      <p>
        Ir al ABM: <Link href="/users">/users</Link>
      </p>
    </main>
  );
}