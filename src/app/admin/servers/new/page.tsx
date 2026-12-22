import { AdminPageHeader } from "@/components/admin/admin-ui";
import { ServerForm } from "@/components/admin/server-form";

export default function NewServerPage() {
  return (
    <div>
      <AdminPageHeader
        title="Add a server"
        description="Create a new Hytale server listing. Required fields are marked with an asterisk — you can save it as a draft if you are not ready to publish."
      />
      <ServerForm />
    </div>
  );
}
