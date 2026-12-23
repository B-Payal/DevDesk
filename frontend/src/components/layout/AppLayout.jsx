import { useState } from "react";
import { Outlet } from "react-router-dom";
import { Sidebar } from "../sidebar/Sidebar";
import { TopNavbar } from "../navbar/TopNavbar";
import { CreateWorkspaceModal } from "../workspaces/CreateWorkspaceModal";

export const AppLayout = () => {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [createModalOpen, setCreateModalOpen] = useState(false);

  return (
    <div className="flex h-screen w-full overflow-hidden aurora-canvas text-slate-900">
      <Sidebar
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed((v) => !v)}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
        onOpenCreateWorkspace={() => setCreateModalOpen(true)}
      />

      <div className="flex flex-1 flex-col min-w-0 overflow-hidden">
        <div className="h-[2px] w-full shrink-0 aurora-top-line opacity-90" />
        <TopNavbar
          onOpenMobileMenu={() => setMobileOpen(true)}
          onOpenCreateWorkspace={() => setCreateModalOpen(true)}
        />
        <main className="flex-1 overflow-y-auto px-4 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-6xl">
            <Outlet context={{ openCreateWorkspace: () => setCreateModalOpen(true) }} />
          </div>
        </main>
      </div>

      <CreateWorkspaceModal
        open={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
      />
    </div>
  );
};
