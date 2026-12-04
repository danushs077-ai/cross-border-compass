import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { AlertTriangle, ExternalLink, FlaskConical, Hammer, RefreshCw, Scale, Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  analyze, getRequirement, impactedBy, DEMO_DESCRIPTION, JURISDICTIONS,
  type Analysis, type Conflict, type JurisdictionId, type Requirement,
} from "@/lib/lexforge";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "LexForge — Regulatory conflict finder" },
      { name: "description", content: "Compare data regulations across jurisdictions, see conflicts, and draft engineering workarounds." },
      { property: "og:title", content: "LexForge — Regulatory conflict finder" },
      { property: "og:description", content: "Compare data regulations across jurisdictions, see conflicts, and draft engineering workarounds." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const [description, setDescription] = useState("");
  const [selected, setSelected] = useState<JurisdictionId[]>([]);
  const [result, setResult] = useState<Analysis | null>(null);
  const [error, setError] = useState<string | null>(null);

  const run = (desc = description, juris = selected) => {
    if (!desc.trim()) return setError("Describe the feature you're planning.");
    if (juris.length === 0) return setError("Select at least one jurisdiction.");
    setError(null);
    setResult(analyze(desc, juris));
  };
  const loadDemo = () => {
    const j: JurisdictionId[] = ["EU", "IN"];
    setDescription(DEMO_DESCRIPTION);
    setSelected(j);
    run(DEMO_DESCRIPTION, j);
  };
  const toggle = (id: JurisdictionId) =>
    setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));

  return (
    <div className="min-h-screen bg-background">
      <div className="bg-warning text-warning-foreground text-center text-sm font-medium py-2 px-4">
        <AlertTriangle className="inline size-4 mr-1 -mt-0.5" />
        Compliance engineering aid, not legal advice. Sample/mock data is labelled; verify everything with counsel.
      </div>
      <header className="bg-primary text-primary-foreground">
        <div className="mx-auto max-w-6xl px-6 py-8 flex items-center gap-3">
          <div className="size-11 rounded-md bg-accent text-accent-foreground grid place-items-center shrink-0"><Hammer className="size-6" /></div>
          <div className="min-w-0">
            <h1 className="font-display text-3xl">LexForge</h1>
            <p className="text-sm opacity-80">Find where regulations pull your product in different directions — before you ship.</p>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-8 grid gap-6 lg:grid-cols-[340px_minmax(0,1fr)]">
        <Card className="h-fit">
          <CardHeader>
            <CardTitle className="font-display text-xl">Plan a feature</CardTitle>
            <CardDescription>Describe what the feature does with personal data.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="desc">Feature description</Label>
              <Textarea id="desc" rows={6} value={description} onChange={(e) => setDescription(e.target.value)}
                placeholder="e.g. Store user profiles and payment records, support deletion requests…" />
            </div>
            <fieldset className="space-y-2">
              <legend className="text-sm font-medium mb-2">Jurisdictions</legend>
              {JURISDICTIONS.map((j) => (
                <label key={j.id} className="flex items-start gap-2 rounded-md border p-2.5 cursor-pointer hover:bg-muted">
                  <Checkbox checked={selected.includes(j.id)} onCheckedChange={() => toggle(j.id)} aria-label={j.name} className="mt-0.5" />
                  <span className="min-w-0"><span className="block text-sm font-medium">{j.name}</span>
                    <span className="block text-xs text-muted-foreground">{j.law}</span></span>
                </label>
              ))}
            </fieldset>
            {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
            <div className="flex flex-col gap-2">
              <Button onClick={() => run()}><Search /> Analyze conflicts</Button>
              <Button variant="outline" onClick={loadDemo}><FlaskConical /> Load demo: EU + India erasure</Button>
            </div>
          </CardContent>
        </Card>

        <section className="min-w-0">
          {!result ? <EmptyState onDemo={loadDemo} /> : result.requirements.length === 0 ? (
            <Card><CardContent className="py-12 text-center space-y-2">
              <p className="font-display text-xl">No matching requirements</p>
              <p className="text-sm text-muted-foreground">Try mentioning what happens to data: storing, deleting, retaining, transferring, backups or breaches.</p>
            </CardContent></Card>
          ) : <Results result={result} />}
        </section>
      </main>
      <footer className="mx-auto max-w-6xl px-6 pb-10 text-xs text-muted-foreground">
        Summaries are paraphrased, not quotations. Items marked “needs research” have not been verified against official text.
      </footer>
    </div>
  );
}

function EmptyState({ onDemo }: { onDemo: () => void }) {
  return (
    <Card className="border-dashed"><CardContent className="py-16 text-center space-y-4">
      <Scale className="size-10 mx-auto text-accent" />
      <p className="font-display text-2xl">Nothing analyzed yet</p>
      <p className="text-sm text-muted-foreground max-w-md mx-auto">Describe a feature and pick jurisdictions, or load the demo to see how EU and Indian rules interact for data erasure.</p>
      <Button variant="outline" onClick={onDemo}>Load demo scenario</Button>
    </CardContent></Card>
  );
}

function StatusBadge({ r }: { r: Requirement }) {
  if (r.status === "mock") return <Badge variant="outline" className="border-accent text-foreground">Mock / sample</Badge>;
  if (r.status === "needs-research") return <Badge className="bg-warning text-warning-foreground hover:bg-warning">Needs research</Badge>;
  return <Badge variant="secondary">Source linked</Badge>;
}
function Source({ r }: { r: Requirement }) {
  if (!r.sourceUrl) return <span className="text-xs text-muted-foreground">No source — fictional demo rule</span>;
  return <a href={r.sourceUrl} target="_blank" rel="noreferrer" className="text-xs underline inline-flex items-center gap-1">{r.sourceLabel}<ExternalLink className="size-3" /></a>;
}
const sevClass: Record<Conflict["severity"], string> = {
  high: "bg-destructive text-destructive-foreground hover:bg-destructive",
  medium: "bg-warning text-warning-foreground hover:bg-warning",
  low: "bg-secondary text-secondary-foreground hover:bg-secondary",
};
const jName = (r?: Requirement) => (r?.jurisdiction === "SAMPLE" ? "Sample" : r?.jurisdiction ?? "?");

function Results({ result }: { result: Analysis }) {
  const [focus, setFocus] = useState<string | null>(result.conflicts[0]?.id ?? null);
  const [changed, setChanged] = useState<string>("");
  const affected = useMemo(() => (changed ? impactedBy(changed, result.conflicts) : []), [changed, result.conflicts]);
  const focused = result.conflicts.find((c) => c.id === focus);
  const affectedIds = new Set(affected.map((c) => c.id));

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-3">
        {[["Requirements", result.requirements.length], ["Possible conflicts", result.conflicts.length],
          ["Needs research", result.requirements.filter((r) => r.status === "needs-research").length]].map(([l, v]) => (
          <Card key={l}><CardContent className="py-4"><p className="text-xs text-muted-foreground">{l}</p><p className="font-display text-3xl">{v}</p></CardContent></Card>
        ))}
      </div>
      <Tabs defaultValue="compare">
        <TabsList className="flex-wrap h-auto">
          <TabsTrigger value="compare">Comparison</TabsTrigger>
          <TabsTrigger value="matrix">Conflict matrix</TabsTrigger>
          <TabsTrigger value="workaround">Workaround & questions</TabsTrigger>
          <TabsTrigger value="simulate">Simulate change</TabsTrigger>
        </TabsList>

        <TabsContent value="compare">
          <Card><CardContent className="pt-6 overflow-x-auto">
            <Table>
              <TableHeader><TableRow><TableHead>Jurisdiction</TableHead><TableHead>Requirement</TableHead><TableHead>Conflicts with</TableHead><TableHead>Affected product decisions</TableHead></TableRow></TableHeader>
              <TableBody>
                {result.requirements.map((r) => {
                  const cs = result.conflicts.filter((c) => c.a === r.id || c.b === r.id);
                  return (
                    <TableRow key={r.id} className="align-top">
                      <TableCell className="font-medium">{jName(r)}</TableCell>
                      <TableCell className="max-w-xs whitespace-normal space-y-1">
                        <div className="flex flex-wrap items-center gap-2"><span className="font-medium">{r.title}</span><StatusBadge r={r} /></div>
                        <p className="text-xs text-muted-foreground">{r.summary}</p><Source r={r} />
                      </TableCell>
                      <TableCell className="whitespace-normal text-xs">{cs.length ? cs.map((c) => getRequirement(c.a === r.id ? c.b : c.a)?.title).join("; ") : "—"}</TableCell>
                      <TableCell className="whitespace-normal text-xs">{[...new Set(cs.flatMap((c) => c.decisions))].join("; ") || "—"}</TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </CardContent></Card>
        </TabsContent>

        <TabsContent value="matrix">
          {result.conflicts.length === 0 ? <Card><CardContent className="py-10 text-center text-sm text-muted-foreground">No conflicts between the selected requirements.</CardContent></Card> : (
            <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
              <div className="space-y-2">
                {result.conflicts.map((c) => (
                  <button key={c.id} onClick={() => setFocus(c.id)}
                    className={`w-full text-left rounded-md border p-3 bg-card transition ${focus === c.id ? "ring-2 ring-ring" : "hover:bg-muted"}`}>
                    <div className="flex items-center justify-between gap-2"><span className="text-xs font-medium">{jName(getRequirement(c.a))} × {jName(getRequirement(c.b))}</span><Badge className={sevClass[c.severity]}>{c.severity}</Badge></div>
                    <p className="text-sm mt-1">{getRequirement(c.a)?.title} <span className="text-muted-foreground">vs</span> {getRequirement(c.b)?.title}</p>
                  </button>
                ))}
              </div>
              {focused && <Card><CardHeader><CardTitle className="font-display text-lg">Why these may conflict</CardTitle></CardHeader>
                <CardContent className="space-y-4 text-sm">
                  <p>{focused.why}</p>
                  {[focused.a, focused.b].map((id) => { const r = getRequirement(id); return r && (
                    <div key={id} className="rounded-md bg-muted p-3 space-y-1"><div className="flex flex-wrap gap-2 items-center"><span className="font-medium">{jName(r)}: {r.title}</span><StatusBadge r={r} /></div><Source r={r} /></div>); })}
                  <div><p className="font-medium mb-1">Affected decisions</p><ul className="list-disc pl-5 text-muted-foreground">{focused.decisions.map((d) => <li key={d}>{d}</li>)}</ul></div>
                </CardContent></Card>}
            </div>)}
        </TabsContent>

        <TabsContent value="workaround" className="space-y-4">
          {result.conflicts.length === 0 && <Card><CardContent className="py-10 text-center text-sm text-muted-foreground">No conflicts, so no workarounds needed.</CardContent></Card>}
          {result.conflicts.map((c) => (
            <Card key={c.id}><CardHeader><CardTitle className="text-base">{getRequirement(c.a)?.title} vs {getRequirement(c.b)?.title}</CardTitle>
              <CardDescription>Draft technical workaround — review with counsel before building. Never reduces users' legal rights or required notifications.</CardDescription></CardHeader>
              <CardContent className="grid gap-4 md:grid-cols-2 text-sm">
                <div><p className="font-medium mb-2">Draft workaround</p><ol className="list-decimal pl-5 space-y-1">{c.workaround.map((w) => <li key={w}>{w}</li>)}</ol></div>
                <div><p className="font-medium mb-2">Open questions</p><ul className="space-y-1.5">{c.questions.map((q) => (
                  <li key={q} className="flex gap-2"><Checkbox aria-label={q} className="mt-0.5" /><span>{q}</span></li>))}</ul></div>
              </CardContent></Card>
          ))}
        </TabsContent>

        <TabsContent value="simulate">
          <Card><CardHeader><CardTitle className="font-display text-lg flex items-center gap-2"><RefreshCw className="size-5" />Simulate a regulation change</CardTitle>
            <CardDescription>Pick a requirement that is being amended to see which findings need review.</CardDescription></CardHeader>
            <CardContent className="space-y-4">
              <select aria-label="Changed requirement" value={changed} onChange={(e) => setChanged(e.target.value)} className="w-full rounded-md border bg-card px-3 py-2 text-sm">
                <option value="">Choose a requirement…</option>
                {result.requirements.map((r) => <option key={r.id} value={r.id}>{jName(r)} — {r.title}</option>)}
              </select>
              {changed && (affected.length === 0 ? <p className="text-sm text-muted-foreground">No current findings depend on this requirement. Nothing to re-review.</p> : (
                <div className="space-y-2"><p className="text-sm font-medium">{affected.length} finding(s) need review</p>
                  {result.conflicts.map((c) => (
                    <div key={c.id} className={`rounded-md border p-3 text-sm flex items-center justify-between gap-2 ${affectedIds.has(c.id) ? "border-destructive bg-destructive/5" : "opacity-50"}`}>
                      <span className="min-w-0">{getRequirement(c.a)?.title} vs {getRequirement(c.b)?.title}</span>
                      <Badge className={affectedIds.has(c.id) ? sevClass.high : sevClass.low}>{affectedIds.has(c.id) ? "Needs review" : "Unaffected"}</Badge>
                    </div>))}
                </div>))}
            </CardContent></Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
