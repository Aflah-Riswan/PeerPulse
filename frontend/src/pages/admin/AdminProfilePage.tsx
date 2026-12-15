import { AdminLayout } from "../../components/layouts/AdminLayout";
import { AdminProfileHeader } from "../../components/admin/profile/AdminProfileHeader";
import { ChangePasswordCard } from "../../components/admin/profile/ChangePasswordCard";
import { PersonalDetailsCard } from "../../components/admin/profile/PersonalDetailsCard";

export const AdminProfilePage = () => {
  return (
    <AdminLayout activeNav="profile">
      <AdminProfileHeader />
      <div className="profile-layout-container">
        <PersonalDetailsCard />
        <ChangePasswordCard />
      </div>
    </AdminLayout>
  );
};
