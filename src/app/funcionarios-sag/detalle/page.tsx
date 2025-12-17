import FuncionarioDetalle from "@/modules/funcionarios-sag/components/FuncionarioDetalle";
import { notFound } from "next/navigation";

export default async function FuncionarioSAGPage({
  searchParams,
}: {
  searchParams: { email?: string };
}) {
    const email = await searchParams.email;

    if (!email) {
        notFound();
    }

    return (
        <main className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 transition-colors duration-200">
            <FuncionarioDetalle email={email} />
        </main>
    );
}
