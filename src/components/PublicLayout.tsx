import { Outlet } from "react-router-dom";

/** Layout de las rutas públicas. */
export default function PublicLayout() {
  return (
    <main className="">
      <Outlet />
    </main>
  );
}
