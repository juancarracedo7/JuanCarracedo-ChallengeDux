import type { Metadata } from "next";
import "primeicons/primeicons.css";
import "primereact/resources/themes/lara-light-blue/theme.css";
import "primereact/resources/primereact.min.css";
import "primeflex/primeflex.css";
import "./globals.css";


export const metadata: Metadata = {
  title: "ABM Usuarios | Challenge Dux",
  description: "CRUD de usuarios con Next 14 + PrimeReact",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es">
      <body>
        <nav className="topbar">
          <div className="topbar-inner">
            <div className="brand">
              <i className="pi pi-bolt mr-2" /> Dux • Usuarios
            </div>
            <div className="spacer" />
            <a className="toplink" href="/users">
              <i className="pi pi-users mr-2" />
              Usuarios
            </a>
          </div>
        </nav>
        <main className="container">{children}</main>
      </body>
    </html>
  );
}
