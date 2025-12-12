import UserDetail from "@/modules/usuarios-SAG/components/UserDetail";

export default async function UsuariosSAGPage({
  params,
}: {
  params: { id: string };
}) {
    const { id } = await params;
    let numberId;
    try {
        numberId = Number(id);
    } catch (error) {
        numberId = 0;
    }
    return (
        <main className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 transition-colors duration-200">
            <UserDetail userId={numberId} />
        </main>
    );
}
