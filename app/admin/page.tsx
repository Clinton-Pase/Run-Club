
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import RunClubMarquee from "@/app/components/RunClubMarquee";

export default async function AdminDashboardPage() {
  const supabase = await createClient();

  const { data, error } = await supabase.auth.getClaims();
  const claims = data?.claims;

  if (error || !claims?.sub) {
    redirect("/login");
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("full_name, is_admin")
    .eq("id", claims.sub)
    .maybeSingle();

  if (profileError || !profile?.is_admin) {
    redirect("/dashboard");
  }

  const adminName = profile.full_name || "Administrator";

  async function signOut() {
    "use server";

    const supabase = await createClient();
    await supabase.auth.signOut();
    redirect("/login");
  }

 
  return (
    <main className="min-h-screen bg-[#031429] px-5 py-10 pb-28 text-white sm:px-10">
      <div className="mx-auto max-w-6xl">

        {/* Header */}
        <header className="flex flex-wrap items-center justify-between gap-5 border-b border-white/10 pb-6">
          <div>
            <p className="text-sm font-semibold uppercase tracking-widest text-emerald-500">
              ALX Run Club
            </p>

            <h1 className="mt-2 text-2xl font-bold">
              Admin Dashboard
            </h1>
          </div>

          <form action={signOut}>
            <button className="rounded-lg bg-white px-4 py-2 text-sm font-semibold text-[#031429] transition hover:bg-red-700 hover:text-white">
              Sign out
            </button>
          </form>
        </header>

        {/* Welcome Section */}
        <section className="mt-10">
          <p className="text-sm font-semibold text-emerald-500">
            Administrator
          </p>

          <h2 className="mt-2 text-3xl font-bold sm:text-4xl">
            Welcome, {adminName}.
          </h2>

          <p className="mt-3 max-w-xl text-sm leading-6 text-gray-300 sm:text-base">
            Manage the ALX Run Club community, challenges and member activities.
          </p>
        </section>

        {/* Management Cards */}
        <section className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">

          <Link
            href="/admin/challenges"
            className="group flex flex-col rounded-2xl border border-white/10 bg-gray-50 p-6 text-[#031429] transition hover:-translate-y-1 hover:shadow-xl sm:p-7"
          >
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
              Challenge management
            </p>

            <h3 className="mt-3 text-2xl font-bold">
              Manage Challenges
            </h3>

            <p className="mt-3 flex-1 text-sm leading-6 text-gray-600">
              Create new challenges, activate drafts and manage existing club challenges.
            </p>

            <span className="mt-6 inline-block text-sm font-bold text-[#031429] group-hover:text-emerald-700">
              Open challenge manager →
            </span>
          </Link>

          <Link
            href="/admin/members"
            className="group flex flex-col rounded-2xl border border-white/10 bg-gray-50 p-6 text-[#031429] transition hover:-translate-y-1 hover:shadow-xl sm:p-7"
          >
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
              Community management
            </p>

            <h3 className="mt-3 text-2xl font-bold">
              Members
            </h3>

            <p className="mt-3 flex-1 text-sm leading-6 text-gray-600">
              View registered runners, check membership details and manage administrator access.
            </p>

            <span className="mt-6 inline-block text-sm font-bold text-[#031429] group-hover:text-emerald-700">
              View members →
            </span>
          </Link>

          <Link
            href="/admin/activities"
            className="group flex flex-col rounded-2xl border border-white/10 bg-gray-50 p-6 text-[#031429] transition hover:-translate-y-1 hover:shadow-xl sm:p-7"
          >
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
              Activity monitoring
            </p>

            <h3 className="mt-3 text-2xl font-bold">
              Member Activities
            </h3>

            <p className="mt-3 flex-1 text-sm leading-6 text-gray-600">
              Review members&apos; logged runs, distances and challenge participation.
            </p>

            <span className="mt-6 inline-block text-sm font-bold text-[#031429] group-hover:text-emerald-700">
              View activities →
            </span>
          </Link>

        </section>

        {/* Member Dashboard */}
        <Link
          href="/dashboard"
          className="fixed bottom-6 right-6 z-50 flex items-center gap-2 rounded-full bg-emerald-500 px-5 py-3 text-sm font-bold text-[#031429] shadow-xl transition hover:-translate-y-1 hover:bg-emerald-400"
        >
          <span>Member Dashboard</span>
          <span>↗</span>
        </Link>

      </div>

         
    </main>
  );
}
