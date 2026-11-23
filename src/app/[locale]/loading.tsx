"use client";

import { usePathname } from "next/navigation";
import "./loading.css";

export default function Loading() {
  const ro=usePathname()?.startsWith("/ro");
  return <div className="blen-loading" role="status" aria-busy="true">
    <p className="sr-only">{ro?"Se încarcă pagina":"Loading page"}</p>
    <span aria-hidden/><span aria-hidden/>
  </div>;
}
