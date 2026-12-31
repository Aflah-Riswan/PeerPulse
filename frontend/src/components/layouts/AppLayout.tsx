import { useState, type ReactNode } from "react";
import { PostListingModal } from "../skill-exchange/PostListingModal";
import { Header } from "./Header";
import { Sidebar } from "./Sidebar";

interface AppLayoutProps {
  children: ReactNode;
}

export const AppLayout = ({ children }: AppLayoutProps) => {
  const [isPostModalOpen, setIsPostModalOpen] = useState(false);

  return (
    <div className="flex min-h-screen w-full bg-slate-50 text-slate-900">
      <Sidebar onOpenPostModal={() => setIsPostModalOpen(true)} />

      <div className="flex min-w-0 flex-1 flex-col md:ml-[275px]">
        <Header />

        <main className="mx-auto flex w-full max-w-[1560px] flex-col gap-7 p-5 md:p-8">
          {children}
        </main>
      </div>

      {isPostModalOpen && <PostListingModal onClose={() => setIsPostModalOpen(false)} />}
    </div>
  );
};
