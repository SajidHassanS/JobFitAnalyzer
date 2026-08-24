// ---------------------------------------------------------------------------
// app/results/page.tsx — Redirect to overview
// ---------------------------------------------------------------------------

import { redirect } from "next/navigation";

export default function ResultsRedirect() {
  redirect("/results/overview");
}
