import MainLayout from "@/components/home/MainLayout";
import { requirePageUser } from "@/lib/auth/service";

export default async function Layout({ children }: { children: React.ReactNode }) {
  await requirePageUser();
  return <MainLayout>{children}</MainLayout>;
}
