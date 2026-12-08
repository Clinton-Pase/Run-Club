

import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import ChallengeNavigation from "@/app/components/ChallengeNavigation";
import RunClubMarquee from "@/app/components/RunClubMarquee";   

export const metadata = {
  title: "New Challenge | ALX Run Club",
  description: "A new ALX Run Club challenge is live. Sign up and run with us.",
  openGraph: {
    title: "New Challenge | ALX Run Club",
    description: "A new challenge is live. Sign up and run with the club.",
    type: "website",
  },
};


type ChallengePageProps = {
    params: Promise<{
        id: string;
    }>;
};

export default async function ChallengePage({
    params,
}: ChallengePageProps) {
    const { id } = await params;



    const supabase = await createClient();

    const { data, error: authError } =
        await supabase.auth.getClaims();

    const claims = data?.claims;

    if (authError || !claims?.sub) {
  const next = `/challenges/${encodeURIComponent(id)}`;

  return (
    <main className="min-h-screen bg-[#031429] px-5 py-16">
      <section className="mx-auto max-w-md rounded-2xl bg-white p-8 text-[#031429]">
        <p className="text-sm font-semibold">ALX Run Club</p>
        <h1 className="mt-2 text-2xl font-bold">
          A new run challenge is live!
        </h1>

        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href={{ pathname: "/signup", query: { next } }}
            className="rounded-lg bg-[#031429] px-4 py-3 font-semibold text-white"
          >
            Sign up to join
          </Link>

          <Link
            href={{ pathname: "/login", query: { next } }}
            className="rounded-lg border border-zinc-300 px-4 py-3 font-semibold"
          >
            Log in
          </Link>
        </div>
      </section>
    </main>
  );
}

const { data: challenge, error } = await supabase
    .from("challenges")
    .select(
        "id, name, description, challenge_type, target_value, target_unit, scoring_method, start_date, end_date, status, badge_name, badge_description"
    )
    .eq("id", id)
    .eq("status", "active")
    .maybeSingle();

if (error || !challenge) {
    notFound();
}

const { data: participation, error: participationError } =
    await supabase
        .from("challenge_participants")
        .select("id, joined_at, completed_at")
        .eq("challenge_id", challenge.id)
        .eq("user_id", claims.sub)
        .maybeSingle();

if (participationError) {
    console.error("Participation lookup error:", participationError);
}


 const isDistanceChallenge =
    challenge.scoring_method === "total_distance";

const isRunDaysChallenge =
    challenge.scoring_method === "run_days";

let totalDistance = 0;
let totalRunDays = 0;

if (participation && (isDistanceChallenge || isRunDaysChallenge)) {
    const { data: activities, error: activitiesError } =
        await supabase
            .from("challenge_activities")
            .select("distance_km, activity_date")
            .eq("challenge_id", challenge.id)
            .eq("user_id", claims.sub);

    if (activitiesError) {
        console.error("Activity lookup error:", activitiesError);
    } else {
        if (isDistanceChallenge) {
            totalDistance = (activities ?? []).reduce(
                (total, activity) =>
                    total + Number(activity.distance_km ?? 0),
                0
            );
        }

        if (isRunDaysChallenge) {
            totalRunDays = new Set(
                (activities ?? []).map(
                    (activity) => activity.activity_date
                )
            ).size;
        }
    }
}
   const target = Number(challenge.target_value ?? 0);

const progressValue = isRunDaysChallenge
    ? totalRunDays
    : isDistanceChallenge
        ? totalDistance
        : 0;

const progressPercentage =
    target > 0
        ? Math.min((progressValue / target) * 100, 100)
        : 0;
    return (
      <main className="relative min-h-screen bg-[#031429] px-5 py-10 pb-34 text-white sm:px-10">
            <div className="mx-auto max-w-4xl">

    <ChallengeNavigation />

                <section className="mt-10 rounded-3xl border border-white/10 bg-zinc-50 p-7 sm:p-10">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                        <span className="rounded-full bg-zinc-900 px-3 py-2 text-xs font-semibold capitalize text-orange-50">
                            {challenge.challenge_type.replace(
                                "_",
                                " "
                            )}
                        </span>

                        <span className="text-sm capitalize text-[#031429]">
                            {challenge.status}
                        </span>
                    </div>

                    <h1 className="mt-6 text-4xl text-[#031429] font-bold">
                        {challenge.name}
                    </h1>

                    <p className="mt-4 max-w-2xl text-base leading-7 text-zinc-900">
                        {challenge.description}
                    </p>

                    <div className="mt-8 grid gap-4 sm:grid-cols-3">
                        <div className="rounded-2xl bg-zinc-950 p-5">
                            <p className="text-xs uppercase tracking-wider text-red-700">
                                Target
                            </p>

                            <p className="mt-2 text-2xl font-bold">
                                {challenge.target_value ?? "—"}{" "}
                                <span className="text-sm font-medium text-zinc-50">
                                    {challenge.target_unit ?? ""}
                                </span>
                            </p>
                        </div>

                        <div className="rounded-2xl bg-zinc-950 p-5">
                            <p className="text-xs uppercase tracking-wider text-red-700">
                                Starts
                            </p>

                            <p className="mt-2 font-semibold">
                                {new Date(
                                    challenge.start_date
                                ).toLocaleDateString("en-NG")}
                            </p>
                        </div>

                        <div className="rounded-2xl bg-zinc-950 p-5">
                            <p className="text-xs uppercase tracking-wider text-red-700">
                                Ends
                            </p>

                            <p className="mt-2 font-semibold">
                                {new Date(
                                    challenge.end_date
                                ).toLocaleDateString("en-NG")}
                            </p>
                        </div>
                    </div>

                    {participation ? (
                        <div className="mt-8 rounded-2xl border border-zinc-500/60 bg-red-700 p-6">
                            <p className="text-sm font-semibold text-orange-50">
                                You are in this challenge
                            </p>

                            <p className="mt-2 text-sm text-zinc-50">
                                You joined on{" "}
                                {new Date(participation.joined_at).toLocaleDateString("en-NG")}.
                            </p>

                     {isDistanceChallenge || challenge.scoring_method === "run_days" ? (
                                <div className="mt-6">
                                    <div className="flex items-center justify-between gap-4 text-sm">
                                        <span className="text-zinc-50">Your progress</span>
                                <span className="font-semibold text-zinc-50">
    {challenge.scoring_method === "run_days"
    ? `${totalRunDays} run days / ${target} run days`
    : `${totalDistance.toFixed(2)} km / ${target} km`}
</span>
                                    </div>

                                    <div
                                        className="mt-3 h-3 overflow-hidden rounded-full bg-zinc-800"
                                        role="progressbar"
                                        aria-label="Challenge progress"
                                        aria-valuemin={0}
                                        aria-valuemax={100}
                                        aria-valuenow={Math.round(progressPercentage)}
                                    >
                                        <div
                                            className="h-full rounded-full bg-[#031429] transition-all"
                                            style={{ width: `${progressPercentage}%` }}
                                        />
                                    </div>

                                    <p className="mt-2 text-sm text-zinc-400">
                                        {progressPercentage.toFixed(0)}% of your target
                                    </p>

                                    {challenge.status === "active" && (
                                        <Link href={`/challenges/${challenge.id}/log`}
                                            className="mt-6 block w-full rounded-xl bg-green-500 px-5 py-4 text-center font-bold text-white hover:bg-zinc-900"
                                        >
                                            Log Activity
                                        </Link>
                                    )}
                                </div>
                            ) : (
                                <p className="mt-4 text-sm text-zinc-50">
                                    Activity tracking for this challenge type is coming next.
                                </p>
                            )}

                            {participation.completed_at && (
                                <p className="mt-4 text-sm font-semibold text-green-400">
                                    Challenge completed 🎉
                                </p>
                            )}
                        </div>
                    ) : (
                        <form
                            action={async () => {
                                "use server";

                                const supabase = await createClient();

                                const {
                                    data: authData,
                                    error: authError,
                                } =
                                    await supabase.auth.getClaims();

                                const userId = authData?.claims?.sub;

                                if (authError || !userId) {
                                    redirect("/login");
                                }

                                const { error } = await supabase
                                    .from("challenge_participants")
                                    .insert({
                                        challenge_id: challenge.id,
                                        user_id: userId,
                                    });

                                if (error) {
                                    throw new Error(
                                        "Unable to join this challenge."
                                    );
                                }

                                redirect(
                                    `/challenges/${challenge.id}`
                                );
                            }}
                            className="mt-8"
                        >
                            <button
                                type="submit"
                                disabled={challenge.status === "completed"}
                                className="w-full rounded-xl bg-orange-500 px-5 py-4 font-bold text-white hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {challenge.status === "completed"
                                    ? "Challenge completed"
                                    : "Join challenge"}
                            </button>
                        </form>
                    )}

                    <div className="mt-8 border-t border-white/10 pt-8">
                        <h2 className="text-xl text-[#031429] font-bold">
                            Challenge rules
                        </h2>

                        <p className="mt-3 text-sm leading-6 text-[#031429] font-semibold">
                            Your ranking is calculated using{" "}
                            <span className="text-[#031429] font-semibold">
                                {challenge.scoring_method.replace(
                                    "_",
                                    " "
                                )}
                            </span>
                            .
                        </p>

                        {challenge.badge_name && (
                            <div className="mt-6 rounded-2xl bg-zinc-950 p-5">
                                <p className="text-xs uppercase tracking-wider text-zinc-500">
                                    Achievement
                                </p>

                                <h3 className="mt-2 font-bold">
                                    {challenge.badge_name}
                                </h3>

                                {challenge.badge_description && (
                                    <p className="mt-2 text-sm text-zinc-400">
                                        {challenge.badge_description}
                                    </p>
                                )}
                            </div>
                        )}
                    </div>
                </section>
            </div>

      <div className="absolute bottom-0 left-0 w-full min-w-0">
        <RunClubMarquee />
      </div>


        </main>
    );
}