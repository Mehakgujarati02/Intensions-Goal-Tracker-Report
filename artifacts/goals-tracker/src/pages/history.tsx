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
import { CheckCircle2, Circle } from "lucide-react";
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
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <header>
        <h1 className="text-4xl font-serif text-foreground font-medium">History.</h1>
        <p className="text-muted-foreground mt-2 text-lg">Reflect on your past intentions.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-1">
          <Card className="border-none shadow-md overflow-hidden bg-card/50 backdrop-blur sticky top-6">
            <CardHeader className="pb-4">
              <CardTitle className="font-serif">Select Date</CardTitle>
            </CardHeader>
            <CardContent>
              <Calendar
                mode="single"
                selected={date}
                onSelect={(d) => d && setDate(d)}
                className="rounded-md"
                classNames={{
                  day_selected: "bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground focus:bg-primary focus:text-primary-foreground",
                  day_today: "bg-accent text-accent-foreground",
                }}
              />
            </CardContent>
          </Card>
        </div>

        <div className="md:col-span-2 space-y-6">
          <Card className="border-none shadow-md overflow-hidden bg-card/50 backdrop-blur">
            <CardHeader className="bg-muted/30 pb-4 border-b border-border/50 flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-xl font-serif">{displayDate(dateStr)}</CardTitle>
                <CardDescription className="mt-1">
                  {summary ? `${summary.completed} of ${summary.total} goals completed (${Math.round(summary.completionRate)}%)` : "No activity"}
                </CardDescription>
              </div>
            </CardHeader>
            <CardContent className="p-4">
              {isLoading ? (
                <div className="py-8 text-center text-muted-foreground">Loading history...</div>
              ) : goals.length === 0 ? (
                <div className="py-12 text-center text-muted-foreground flex flex-col items-center">
                  <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center mb-3">
                    <Circle className="w-6 h-6 text-muted-foreground/40" />
                  </div>
                  <p>No intentions recorded for this day.</p>
                </div>
              ) : (
                <ul className="space-y-2">
                  {goals.map((goal) => (
                    <li 
                      key={goal.id} 
                      className={cn(
                        "flex items-center gap-4 p-4 rounded-xl border border-border/50",
                        goal.completed ? "bg-muted/20" : "bg-background"
                      )}
                    >
                      {goal.completed ? (
                        <CheckCircle2 className="w-6 h-6 text-primary shrink-0" />
                      ) : (
                        <Circle className="w-6 h-6 text-muted-foreground/30 shrink-0" />
                      )}
                      <div>
                        <span className={cn(
                          "text-[15px]",
                          goal.completed ? "text-muted-foreground" : "font-medium text-foreground"
                        )}>
                          {goal.title}
                        </span>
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
