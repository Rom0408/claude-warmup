const TZ = "Asia/Jerusalem";

// [שעה, דקה] מקומית — הירייה מתבצעת בחלון של 5 דקות מהדקה הזו
const FIRES = [
  [7, 0],    // נפתח ~07:00 → מתאפס ~12:00
  [12, 5],   // נפתח ~12:05 → מתאפס ~17:05
  [17, 10],  // נפתח ~17:10 → מתאפס ~22:10
];

export default {
  async scheduled(event, env, ctx) {
    ctx.waitUntil(maybeDispatch(env));
  },
};

async function maybeDispatch(env) {
  const [hour, minute] = new Intl.DateTimeFormat("en-GB", {
    timeZone: TZ,
    hour: "numeric",
    minute: "numeric",
    hour12: false,
  })
    .format(new Date())
    .split(":")
    .map(Number);

  const due = FIRES.some(([h, m]) => hour === h && minute >= m && minute < m + 5);
  console.log(`local ${hour}:${minute} — ${due ? "dispatching" : "skip"}`);
  if (due) await dispatch(env);
}

async function dispatch(env) {
  const res = await fetch(
    "https://api.github.com/repos/Rom0408/claude-warmup/actions/workflows/warmup.yml/dispatches",
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.GH_PAT}`,
        Accept: "application/vnd.github+json",
        "User-Agent": "claude-warmup-worker",
        "X-GitHub-Api-Version": "2022-11-28",
      },
      body: JSON.stringify({ ref: "main" }),
    }
  );
  console.log("dispatch status", res.status);
  return res.status;
}
