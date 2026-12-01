
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { setMemberAdmin } from "./action";
import RunClubMarquee from "@/app/components/RunClubMarquee";

export default async function AdminMembersPage() {
  const supabase = await createClient();

  const { data, error: authError } = await supabase.auth.getClaims();
  const claims = data?.claims;

  if (authError || !claims?.sub) {
    redirect("/login");
  }

  const { data: admin, error: adminError } = await supabase
    .from("profiles")
    .select("is_admin")
    .eq("id", claims.sub)
    .maybeSingle();

  if (adminError || !admin?.is_admin) {
    redirect("/dashboard");
  }

  const { data: members, error } = await supabase
    .from("profiles")
    .select("id, full_name, created_at, is_admin")
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error("Unable to load members.");
  }

 
  return (
    <main className="min-h-screen bg-[#031429] px-5 py-10 text-white sm:px-10">
      <div className="mx-auto max-w-6xl">

        {/* Header */}
        <header className="border-b border-white/10 pb-6">
          <Link
            href="/admin"
            className="text-sm font-semibold text-emerald-400 hover:text-white"
          >
            ← Back to Admin Dashboard
          </Link>

          <h1 className="mt-4 text-3xl font-bold sm:text-4xl">
            Members Management
          </h1>

          <p className="mt-3 text-sm text-gray-300">
            View and manage registered ALX Run Club members.
          </p>
        </header>

        {/* Member Count */}
        <section className="mt-8 rounded-2xl bg-gray-50 p-6 text-[#031429] sm:p-8">
          <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
            Total registered members
          </p>

          <h2 className="mt-3 text-4xl font-extrabold sm:text-5xl">
            {members?.length ?? 0}
          </h2>

          <p className="mt-2 text-sm text-gray-600">
            ALX Run Club community
          </p>
        </section>

        {/* Members List */}
        <section className="mt-10">

          <div className="mb-6">
            <h2 className="text-2xl font-bold">
              Community Members
            </h2>

            <p className="mt-2 text-sm text-gray-300">
              Manage membership details and administrator access.
            </p>
          </div>

          {members?.length === 0 ? (
            <div className="rounded-2xl bg-gray-50 p-8">
              <p className="text-gray-600">
                No members found.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-2xl bg-gray-50 text-[#031429]">
              <table className="w-full min-w-[600px] text-left">

                <thead className="bg-gray-200 text-xs font-bold uppercase tracking-wider text-[#031429]">
                  <tr>
                    <th className="px-6 py-5">Member</th>
                    <th className="px-6 py-5">Date joined</th>
                    <th className="px-6 py-5">Role</th>
                    <th className="px-6 py-5">Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {members?.map((member) => (
                    <tr
                      key={member.id}
                      className="border-t border-gray-200 transition hover:bg-gray-100"
                    >
                      <td className="px-6 py-5">
                        <div className="flex items-center gap-3">

                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#031429] font-bold text-white">
                            {(member.full_name || "M")
                              .charAt(0)
                              .toUpperCase()}
                          </div>

                          <span className="font-semibold">
                            {member.full_name || "Unnamed member"}
                          </span>

                        </div>
                      </td>

                      <td className="px-6 py-5 text-sm text-gray-600">
                        {new Date(member.created_at).toLocaleDateString(
                          "en-NG"
                        )}
                      </td>

                      <td className="px-6 py-5">
                        <span
                          className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                            member.is_admin
                              ? "bg-[#031429] text-white"
                              : "bg-emerald-100 text-emerald-800"
                          }`}
                        >
                          {member.is_admin ? "Admin" : "Member"}
                        </span>
                      </td>

                      <td className="px-6 py-5">
                        {member.id !== claims.sub && (
                          <form
                            action={setMemberAdmin.bind(
                              null,
                              member.id,
                              !member.is_admin
                            )}
                          >
                            <button
                              type="submit"
                              className={`whitespace-nowrap rounded-lg px-4 py-2.5 text-xs font-semibold transition ${
                                member.is_admin
                                  ? "bg-red-100 text-red-700 hover:bg-red-700 hover:text-white"
                                  : "bg-[#031429] text-white hover:bg-emerald-700"
                              }`}
                            >
                              {member.is_admin
                                ? "Remove Admin"
                                : "Make Admin"}
                            </button>
                          </form>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>

              </table>
            </div>
          )}
        </section>

      </div>

      
                  <div className="absolute bottom-[-170] left-0 w-full min-w-0 overflow-hidden">
                    <RunClubMarquee />
                  </div>
    </main>
  );
}
