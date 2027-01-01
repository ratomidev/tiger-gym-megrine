import { requirePageUser } from "@/lib/auth/service";
import UsersList from "@/components/users/usersList";
import { Metadata } from "next";
export const metadata: Metadata = {
  title: "Utilisateurs - Tiger Gym",
};
export default async function UsersPage() {
  await requirePageUser(true);
  return <UsersList />;
}
