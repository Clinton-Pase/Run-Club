import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import CreateChallengeForm from "./CreateChallengeForm";
import RunClubMarquee from "@/app/components/RunClubMarquee";
import CopyChallengeLink from "@/app/components/CopyChallengeLink";
import {
  publishChallenge,
  unpublishChallenge,
} from "./action";

export default async function AdminChallengesPage() {
  const supabase = await createClient();

  const { data, error: authError } =
    await supabase.auth.getClaims();

  const claims = data?.claims;

  if (authError || !claims?.sub) {
    redirect("/login");
  }

  const { data: profile, error: profileError } =
    await supabase
      .from("profiles")
      .select("is_admin")
      .eq("id", claims.sub)
      .maybeSingle();

  if (profileError || !profile?.is_admin) {
    redirect("/dashboard");
  }

  const { data: challenges, error } = await supabase
    .from("challenges")
    .select(
      "id, name, description, challenge_type, target_value, target_unit, scoring_method, start_date, end_date, status, badge_name"
    )
    .order("start_date", { ascending: false });

  if (error) {
    throw new Error("Unable to load challenges.");
  }

  return (
    <main className="min-h-screen bg-[#031429] px-5 py-10 text-white sm:px-10">
      <div className="mx-auto max-w-6xl">

        {/* Header */}
        <header className="border-b border-white/10 pb-6">
          <div>
            <Link
              href="/admin"
              className="text-sm font-semibold text-emerald-400 hover:text-white"
            >
              ← Back to Admin Dashboard
            </Link>

            <h1 className="mt-4 text-3xl font-bold sm:text-4xl">
              Challenge Manager
            </h1>

            <p className="mt-3 text-sm text-gray-300">
              Create and manage ALX Run Club challenges.
            </p>
          </div>
        </header>

        {/* Create Challenge */}
        <div className="mt-8">
          <CreateChallengeForm />
        </div>

        {/* Existing Challenges */}
        <section className="mt-10">
          <div className="mb-6">
            <h2 className="text-2xl font-bold">
              Club Challenges
            </h2>

            <p className="mt-2 text-sm text-gray-300">
              View and manage all existing challenges.
            </p>
          </div>

          {challenges?.length === 0 ? (
            <div className="rounded-2xl bg-gray-50 p-8">
              <p className="text-gray-600">
                No challenges have been created yet.
              </p>
            </div>
          ) : (
            <div className="grid gap-5 md:grid-cols-2">
              {challenges?.map((challenge) => (
                <article
                  key={challenge.id}
                  className="rounded-2xl bg-gray-50 p-6 text-[#031429] sm:p-7"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <p className="text-xs font-bold uppercase tracking-widest text-emerald-700">
                        {challenge.challenge_type.replace("_", " ")}
                      </p>

                      <h2 className="mt-2 text-xl font-bold">
                        {challenge.name}
                      </h2>
                    </div>

                    <span
                      className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                        challenge.status === "active"
                          ? "bg-emerald-100 text-emerald-800"
                          : challenge.status === "archived"
                            ? "bg-gray-200 text-gray-600"
                            : challenge.status === "draft"
                              ? "bg-amber-100 text-amber-800"
                              : "bg-blue-100 text-blue-800"
                      }`}
                    >
                      {challenge.status}
                    </span>
                  </div>

                  <p className="mt-4 text-sm leading-6 text-gray-600">
                    {challenge.description}
                  </p>

                  {challenge.target_value && (
                    <div className="mt-5 rounded-xl bg-[#031429] p-4 text-white">
                      <p className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
                        Target
                      </p>

                      <p className="mt-1 text-xl font-bold">
                        {challenge.target_value}{" "}
                        {challenge.target_unit}
                      </p>
                    </div>
                  )}

                  <div className="mt-5 grid grid-cols-2 gap-4 text-sm">
                    <div className="rounded-xl bg-gray-200/70 p-4">
                      <p className="text-xs font-medium text-gray-600">
                        Starts
                      </p>

                      <p className="mt-1 font-semibold">
                        {new Date(
                          challenge.start_date
                        ).toLocaleDateString("en-NG")}
                      </p>
                    </div>

                    <div className="rounded-xl bg-gray-200/70 p-4">
                      <p className="text-xs font-medium text-gray-600">
                        Ends
                      </p>

                      <p className="mt-1 font-semibold">
                        {new Date(
                          challenge.end_date
                        ).toLocaleDateString("en-NG")}
                      </p>
                    </div>
                  </div>

                  <div className="mt-6 border-t border-gray-200 pt-5">
                    <p className="text-xs uppercase tracking-wider text-gray-500">
                      Scoring method
                    </p>

                    <p className="mt-1 text-sm font-semibold capitalize">
                      {challenge.scoring_method.replace("_", " ")}
                    </p>
                  </div>

                  <div className="mt-6 flex flex-wrap gap-3">
                    {challenge.status === "active" && (
  <CopyChallengeLink id={challenge.id} />
)}
                    {challenge.status === "draft" && (
                      <form
                        action={publishChallenge.bind(null, challenge.id)}
                      >
                        <button
                          type="submit"
                          className="rounded-xl bg-emerald-500 px-5 py-3 text-sm font-bold text-[#031429] transition hover:bg-emerald-400"
                        >
                          Activate Challenge
                        </button>
                      </form>
                    )}

                    {challenge.status === "upcoming" && (
                      <form
                        action={unpublishChallenge.bind(null, challenge.id)}
                      >
                        <button
                          type="submit"
                          className="rounded-xl border border-gray-300 px-5 py-3 text-sm font-semibold text-[#031429] transition hover:bg-gray-200"
                        >
                          Unpublish
                        </button>
                      </form>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>

      
                  <div className="absolute bottom-[51 rem] left-0 w-full min-w-0 overflow-hidden">
                    <RunClubMarquee />
                  </div>
    </main>
  );
}
