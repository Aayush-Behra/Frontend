import { ReactNode } from "react";
import { Sidebar } from "../components/Sidebar";

export function MainLayout({ children }: { children: ReactNode }) {
  return (
    <div className="h-screen w-screen flex bg-white overflow-hidden">
      <Sidebar />
      {children}
    </div>
  );
}
