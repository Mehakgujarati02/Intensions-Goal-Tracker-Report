import { useState } from "react";
import { 
  useListGoals, 
  useGetDailySummary, 
  getListGoalsQueryKey,
  getGetDailySummaryQueryKey
} from "@workspace/api-client-react";
import { formatDateString, displayDate } from "@/lib/date";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Calendar } from "@/components/ui/calendar";
import { CheckCircle2, Circle, Clock, Tag } from "lucide-react";
import { cn } from "@/lib/utils";

export default function HistoryPage() {
  const [date, setDate] = useState<Date>(new Date());
  const dateStr = formatDateString(date);

  const { data: goals = [], isLoading } = useListGoals(
    { date: dateStr },
    { query: { queryKey: getListGoalsQueryKey({ date: dateStr }) } }
  );

  const { data: summary } = useGetDailySummary(
    { date: dateStr },
    { query: { queryKey: getGetDailySummaryQueryKey({ date: dateStr }) } }
  );

  return (
    <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-700 pb-12">
      <header>
        <h1 className="text-5xl font-serif text-foreground font-semibold tracking-tight">History.</h1>
        <p className="text-muted-foreground mt-3 text-xl font-medium">Reflect on your past intentions.</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1">
          <Card className="border-border/60 shadow-xl overflow-hidden bg-card/80 backdrop-blur-sm sticky top-10 rounded-2xl">
            <CardHeader className="pb-4 bg-muted/20 border-b border-border/40">
              <CardTitle className="font-serif text-xl">Select Date</CardTitle>
            </CardHeader>
            <CardContent className="p-4">
              <Calendar
                mode="single"
                selected={date}
                onSelect={(d) => d && setDate(d)}
                className="rounded-xl mx-auto"
                classNames={{
                  day_selected: "bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground focus:bg-primary focus:text-primary-foreground rounded-lg shadow-sm font-bold",
                  day_today: "bg-primary/10 text-primary rounded-lg font-bold",
                  day: "rounded-lg w-9 h-9 hover:bg-muted transition-colors font-medium",
                }}
              />
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-2 space-y-6">
          <Card className="border-border/60 shadow-xl overflow-hidden bg-card/80 backdrop-blur-sm rounded-2xl">
            <CardHeader className="bg-gradient-to-r from-primary/10 to-transparent pb-6 border-b border-border/40 flex flex-row items-center justify-between relative overflow-hidden">
              <div className="absolute right-0 top-0 bottom-0 w-32 bg-gradient-to-l from-primary/5 to-transparent" />
              <div className="relative z-10 w-full">
                <CardTitle className="text-3xl font-serif text-foreground">{displayDate(dateStr)}</CardTitle>
                
                {summary && summary.total > 0 && (
                  <div className="mt-4 flex items-center gap-4">
                    <div className="flex-1 h-2 bg-background rounded-full overflow-hidden shadow-inner border border-border/50">
                      <div 
                        className="h-full bg-primary transition-all duration-1000 ease-out"
                        style={{ width: `${summary.completionRate}%` }}
                      />
                    </div>
                    <span className="font-serif font-bold text-lg text-primary">{Math.round(summary.completionRate)}%</span>
                  </div>
                )}
              </div>
            </CardHeader>
            <CardContent className="p-5">
              {isLoading ? (
                <div className="py-16 text-center text-muted-foreground font-medium">Loading history...</div>
              ) : goals.length === 0 ? (
                <div className="py-20 text-center text-muted-foreground flex flex-col items-center">
                  <div className="w-20 h-20 rounded-full bg-muted/50 flex items-center justify-center mb-6 shadow-sm border border-border">
                    <Clock className="w-10 h-10 text-muted-foreground/40" strokeWidth={1.5} />
                  </div>
                  <p className="font-serif text-2xl text-foreground mb-2">A quiet day.</p>
                  <p className="text-lg">No intentions were recorded for this date.</p>
                </div>
              ) : (
                <ul className="space-y-3">
                  {goals.map((goal) => (
                    <li 
                      key={goal.id} 
                      className={cn(
                        "flex items-center gap-5 p-5 rounded-2xl border transition-all duration-300",
                        goal.completed ? "bg-muted/40 border-border/30 shadow-sm" : "bg-background border-border shadow-md"
                      )}
                    >
                      {goal.completed ? (
                        <CheckCircle2 className="w-7 h-7 text-primary shrink-0" strokeWidth={2.5} />
                      ) : (
                        <Circle className="w-7 h-7 text-muted-foreground/30 shrink-0" strokeWidth={2.5} />
                      )}
                      <div className="flex flex-col flex-1">
                        <span className={cn(
                          "text-lg",
                          goal.completed ? "text-muted-foreground line-through" : "font-semibold text-foreground"
                        )}>
                          {goal.title}
                        </span>
                        
                        {/* Meta info row */}
                        <div className="flex items-center gap-3 mt-2">
                          {goal.category && (
                            <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-muted-foreground bg-muted/50 px-2 py-0.5 rounded-full border border-border/50">
                              <Tag className="w-3 h-3" />
                              {goal.category}
                            </span>
                          )}
                          
                          {goal.completed && goal.updatedAt && (
                            <span className="text-xs text-muted-foreground/70 font-medium flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              {new Date(goal.updatedAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                            </span>
                          )}
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
