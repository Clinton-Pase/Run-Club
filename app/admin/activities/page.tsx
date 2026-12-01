
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import RunClubMarquee from "@/app/components/RunClubMarquee";

export default async function AdminActivitiesPage() {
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

  const { data: activities, error } = await supabase
    .from("challenge_activities")
    .select(
      "id, user_id, challenge_id, activity_date, distance_km, note, created_at"
    )
    .order("activity_date", { ascending: false });

  if (error) {
    throw new Error("Unable to load member activities.");
  }

  const userIds = [...new Set(
    (activities ?? []).map((activity) => activity.user_id)
  )];

  const challengeIds = [...new Set(
    (activities ?? []).map((activity) => activity.challenge_id)
  )];

  const { data: profiles } = userIds.length
    ? await supabase
        .from("profiles")
        .select("id, full_name")
        .in("id", userIds)
    : { data: [] };

  const { data: challenges } = challengeIds.length
    ? await supabase
        .from("challenges")
        .select("id, name")
        .in("id", challengeIds)
    : { data: [] };

  const profileMap = new Map(
    (profiles ?? []).map((profile) => [profile.id, profile.full_name])
  );

  const challengeMap = new Map(
    (challenges ?? []).map((challenge) => [challenge.id, challenge.name])
  );

  
  return (
    <main className="min-h-screen bg-[#031429] px-5 py-10 pb-28 text-white sm:px-10">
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
            Activity Oversight
          </h1>

          <p className="mt-3 text-sm text-gray-300">
            Review running activities logged by club members.
          </p>
        </header>

        {/* Activity Count */}
        <section className="mt-8 rounded-2xl bg-gray-50 p-6 text-[#031429] sm:p-8">
          <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
            Total activities logged
          </p>

          <h2 className="mt-3 text-4xl font-extrabold sm:text-5xl">
            {activities?.length ?? 0}
          </h2>

          <p className="mt-2 text-sm text-gray-600">
            Recorded club activities
          </p>
        </section>

        {/* Activity Records */}
        <section className="mt-10">

          <div className="mb-6">
            <h2 className="text-2xl font-bold">
              Member Activities
            </h2>

            <p className="mt-2 text-sm text-gray-300">
              Review logged distances and challenge participation.
            </p>
          </div>

          {!activities?.length ? (
            <div className="rounded-2xl bg-gray-50 p-8">
              <p className="text-gray-600">
                No activities have been logged yet.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-2xl bg-gray-50 text-[#031429]">
              <table className="w-full min-w-[850px] text-left">

                <thead className="bg-gray-200 text-xs font-bold uppercase tracking-wider text-[#031429]">
                  <tr>
                    <th className="px-6 py-5">Member</th>
                    <th className="px-6 py-5">Challenge</th>
                    <th className="px-6 py-5">Date</th>
                    <th className="px-6 py-5">Distance</th>
                    <th className="px-6 py-5">Note</th>
                  </tr>
                </thead>

                <tbody>
                  {activities.map((activity) => (
                    <tr
                      key={activity.id}
                      className="border-t border-gray-200 transition hover:bg-gray-100"
                    >
                      <td className="px-6 py-5">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#031429] font-bold text-white">
                            {(profileMap.get(activity.user_id) || "M")
                              .charAt(0)
                              .toUpperCase()}
                          </div>

                          <span className="font-semibold">
                            {profileMap.get(activity.user_id) || "Unknown member"}
                          </span>
                        </div>
                      </td>

                      <td className="px-6 py-5 text-sm font-semibold text-emerald-700">
                        {challengeMap.get(activity.challenge_id) || "Unknown challenge"}
                      </td>

                      <td className="whitespace-nowrap px-6 py-5 text-sm text-gray-600">
                        {new Date(
                          `${activity.activity_date}T00:00:00`
                        ).toLocaleDateString("en-NG")}
                      </td>

                      <td className="whitespace-nowrap px-6 py-5">
                        <span className="rounded-lg bg-emerald-100 px-3 py-2 text-sm font-bold text-emerald-800">
                          {activity.distance_km} km
                        </span>
                      </td>

                      <td className="px-6 py-5 text-sm leading-6 text-gray-600">
                        {activity.note || "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>

              </table>
            </div>
          )}
        </section>
      </div>

      {/* Member Dashboard */}
      <Link
        href="/dashboard"
        className="fixed bottom-6 right-6 z-50 rounded-full bg-emerald-500 px-5 py-3 text-sm font-bold text-[#031429] shadow-xl transition hover:-translate-y-1 hover:bg-emerald-400"
      >
        Member Dashboard ↗
      </Link>

      
                  <div className="absolute bottom-[-150] left-0 w-full min-w-0 overflow-hidden">
                    <RunClubMarquee />
                  </div>
    </main>
  );
}
