import { modelReport as m } from "@/lib/data";

/** How the numbers were made: what xG is, our model, how it compares, and the data credit. */
export default function Method() {
  const ours = m.models[m.chosen_model];
  const sb = m.benchmark_statsbomb_xg;
  const fmt = (n: number) => n.toLocaleString("en-GB");
  return (
    <section className="mx-auto max-w-2xl px-5 py-16 md:py-24">
      <h2 className="text-2xl font-bold">How the numbers were made</h2>
      <p className="mt-4 leading-relaxed text-foreground/80">
        <strong>Expected goals (xG)</strong> is the chance that a shot becomes a goal, judged from where and how it was
        taken. A shot rated 10% goes in about one time in ten. Add up a team&apos;s shots and you get how many goals its
        chances were worth.
      </p>
      <p className="mt-4 leading-relaxed text-foreground/80">
        Every xG number on this site comes from a model trained for this project, not from a data provider. It learned
        from <strong>{fmt(m.non_penalty_shots)} shots</strong> in {fmt(m.training_matches)} men&apos;s matches in StatsBomb&apos;s
        open data, using distance and angle to goal, body part, technique, the type of pass that set it up, and where
        defenders and the keeper stood at the moment of the shot. Every match with a full story here was kept out of
        training. Penalties are valued at the training-data conversion rate, {Math.round(m.penalty_xg * 100)}%.
      </p>
      <div className="mt-6 overflow-hidden rounded-xl border border-foreground/10">
        <table className="w-full text-left text-sm tabular-nums">
          <caption className="sr-only">Model accuracy on {fmt(m.test_shots)} held-out shots</caption>
          <thead className="bg-foreground/5 text-foreground/60">
            <tr>
              <th className="px-4 py-2 font-medium">On {fmt(m.test_shots)} unseen shots</th>
              <th className="px-4 py-2 font-medium">Our model</th>
              <th className="px-4 py-2 font-medium">StatsBomb xG</th>
            </tr>
          </thead>
          <tbody>
            <tr className="border-t border-foreground/10">
              <td className="px-4 py-2">Log loss (lower is better)</td>
              <td className="px-4 py-2 font-semibold">{ours.log_loss.toFixed(3)}</td>
              <td className="px-4 py-2">{sb.log_loss.toFixed(3)}</td>
            </tr>
            <tr className="border-t border-foreground/10">
              <td className="px-4 py-2">ROC AUC (higher is better)</td>
              <td className="px-4 py-2 font-semibold">{ours.roc_auc.toFixed(3)}</td>
              <td className="px-4 py-2">{sb.roc_auc.toFixed(3)}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-sm text-foreground/50">
        StatsBomb&apos;s professional xG is shown only as a benchmark. The model is a gradient-boosted tree (XGBoost),
        chosen over a logistic regression baseline because it scored better on matches it had never seen.
      </p>
      <p className="mt-8 leading-relaxed text-foreground/80">
        <strong>The match rating</strong> is ours too. First, an expected-threat model learned from{" "}
        {fmt(m.rating.matches)} of the same matches how likely a possession is to end in a goal from each part of the
        pitch. A player then earns credit for the threat his passes and carries add, for his shots (our xG, plus some
        credit for finishing), for the chances he creates and for winning the ball back where the opponent was
        dangerous, and loses it for giving the ball away. That total is ranked against{" "}
        {fmt(m.rating.player_matches)} outfield performances of 45 minutes or more: the median is a 6.5, the top 10%
        start at 7.7 and the top 1% at 8.9. Keepers aren&apos;t rated.
      </p>
    </section>
  );
}
