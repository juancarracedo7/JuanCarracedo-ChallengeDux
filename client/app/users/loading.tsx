"use client";
import { ProgressSpinner } from "primereact/progressspinner";

export default function Loading() {
  return (
    <div className="flex align-items-center justify-content-center" style={{ minHeight: "50vh" }}>
      <ProgressSpinner style={{ width: "3rem", height: "3rem" }} strokeWidth="4" />
    </div>
  );
}
