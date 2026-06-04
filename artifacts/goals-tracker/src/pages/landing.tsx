import { Link } from "wouter";
import { CheckCircle2, BarChart2, History, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function LandingPage() {
  return (
    <div className="min-h-[100dvh] bg-background flex flex-col">
      <header className="px-8 py-6 flex items-center justify-between border-b border-border/40">
        <div className="flex items-center gap-2 text-primary">
          <CheckCircle2 className="w-6 h-6" />
          <span className="font-serif font-semibold text-xl text-foreground">Intentions</span>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/sign-in">
            <Button variant="ghost" className="font-medium text-muted-foreground hover:text-foreground" data-testid="link-sign-in">
              Sign in
            </Button>
          </Link>
          <Link href="/sign-up">
            <Button className="font-medium shadow-sm" data-testid="link-sign-up">
              Get started
            </Button>
          </Link>
        </div>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center px-6 text-center py-24">
        <div className="max-w-2xl mx-auto space-y-8">
          <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-1.5 rounded-full text-sm font-medium mb-2">
            <CheckCircle2 className="w-4 h-4" />
            Your personal daily goals companion
          </div>

          <h1 className="text-5xl md:text-6xl font-serif font-medium text-foreground leading-tight tracking-tight">
            Set intentions.<br />Track progress.<br />
            <span className="text-primary">Build momentum.</span>
          </h1>

          <p className="text-lg text-muted-foreground max-w-lg mx-auto leading-relaxed">
            A calm, personal space to set your daily goals, tick them off as you go, and reflect on your progress — all in one beautifully simple app.
          </p>

          <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
            <Link href="/sign-up">
              <Button size="lg" className="font-semibold px-8 shadow-md gap-2" data-testid="cta-get-started">
                Get started free <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
            <Link href="/sign-in">
              <Button size="lg" variant="outline" className="font-semibold px-8 border-border/60" data-testid="cta-sign-in">
                Sign in
              </Button>
            </Link>
          </div>
        </div>

        <div className="mt-24 grid grid-cols-1 md:grid-cols-3 gap-6 max-w-3xl w-full">
          {[
            {
              icon: CheckCircle2,
              title: "Daily goals",
              description: "Add your intentions for the day and check them off with a satisfying tick.",
            },
            {
              icon: History,
              title: "Full history",
              description: "Browse any past day to see what you set out to do and how you did.",
            },
            {
              icon: BarChart2,
              title: "Progress reports",
              description: "Generate summaries of your day with weekly performance charts.",
            },
          ].map((feature) => (
            <div
              key={feature.title}
              className="bg-card border border-border/50 rounded-2xl p-6 text-left shadow-sm"
            >
              <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center mb-4">
                <feature.icon className="w-5 h-5 text-primary" />
              </div>
              <h3 className="font-serif font-medium text-lg text-foreground mb-2">{feature.title}</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">{feature.description}</p>
            </div>
          ))}
        </div>
      </main>

      <footer className="text-center py-6 text-sm text-muted-foreground border-t border-border/40">
        Intentions — your personal space for daily growth.
      </footer>
    </div>
  );
}
