import { useState, useMemo } from "react";
import { 
  useListReports, 
  useGenerateReport,
  useGetStreak,
  getListReportsQueryKey,
  getGetStreakQueryKey
} from "@workspace/api-client-react";
import { formatDateString, displayDate } from "@/lib/date";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { FileText, CalendarIcon, Loader2, Star, Target } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { cn } from "@/lib/utils";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from "recharts";

export default function ReportsPage() {
  const [date, setDate] = useState<Date>(new Date());
  const queryClient = useQueryClient();
  
  const { data: reports = [], isLoading } = useListReports({
    query: { queryKey: getListReportsQueryKey() }
  });

  const { data: streak } = useGetStreak({
    query: { queryKey: getGetStreakQueryKey() }
  });

  const generateReport = useGenerateReport();

  const handleGenerate = () => {
    generateReport.mutate({
      data: { date: formatDateString(date) }
    }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListReportsQueryKey() });
      }
    });
  };

  const chartData = useMemo(() => {
    if (!streak?.last7Days) return [];
    return streak.last7Days.map(d => ({
      name: new Date(d.date + 'T12:00:00').toLocaleDateString('en-US', {weekday: 'short'}),
      rate: Math.round(d.completionRate * 100),
      fullDate: d.date
    }));
  }, [streak]);

  const renderStars = (rate: number) => {
    const stars = [];
    const count = rate >= 100 ? 5 : rate >= 80 ? 4 : rate >= 60 ? 3 : rate >= 40 ? 2 : 1;
    for (let i=0; i<5; i++) {
      stars.push(
        <Star 
          key={i} 
          className={cn("w-4 h-4", i < count ? "fill-primary text-primary" : "text-muted")} 
        />
      );
    }
    return <div className="flex gap-1">{stars}</div>;
  };

  return (
    <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-700 pb-12">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-5xl font-serif text-foreground font-semibold tracking-tight">Reports.</h1>
          <p className="text-muted-foreground mt-3 text-xl font-medium">AI-generated summaries of your progress.</p>
        </div>
        
        <div className="flex items-center gap-3 bg-card p-2 rounded-2xl shadow-sm border border-border/60">
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="ghost" className="font-medium hover:bg-muted/50 rounded-xl h-11 px-4">
                <CalendarIcon className="mr-2 h-5 w-5 text-primary" />
                {displayDate(formatDateString(date))}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0 rounded-2xl border-border/60 shadow-xl" align="end">
              <Calendar
                mode="single"
                selected={date}
                onSelect={(d) => d && setDate(d)}
                initialFocus
                className="p-3"
              />
            </PopoverContent>
          </Popover>
          <div className="w-[1px] h-8 bg-border/60 mx-1" />
          <Button 
            onClick={handleGenerate} 
            disabled={generateReport.isPending}
            className="shadow-sm rounded-xl h-11 px-6 font-semibold"
          >
            {generateReport.isPending ? (
              <Loader2 className="mr-2 h-5 w-5 animate-spin" />
            ) : (
              <FileText className="mr-2 h-5 w-5" />
            )}
            Generate
          </Button>
        </div>
      </header>

      {/* Weekly Chart */}
      {chartData.length > 0 && (
        <Card className="border-border/60 shadow-xl bg-card/80 backdrop-blur-sm rounded-2xl overflow-hidden">
          <CardHeader className="pb-2">
            <CardTitle className="font-serif text-2xl flex items-center gap-2">
              <Target className="w-6 h-6 text-primary" /> Weekly Performance
            </CardTitle>
            <CardDescription className="text-base">Completion rate over the last 7 days</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[240px] w-full mt-4">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 20, right: 0, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" opacity={0.5} />
                  <XAxis 
                    dataKey="name" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12, fontWeight: 600 }}
                    dy={10}
                  />
                  <YAxis 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
                    domain={[0, 100]}
                    tickFormatter={(val) => `${val}%`}
                  />
                  <Tooltip 
                    cursor={{ fill: 'hsl(var(--muted))', opacity: 0.2 }}
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: 'var(--shadow-md)' }}
                    formatter={(value) => [`${value}%`, 'Completion Rate']}
                  />
                  <ReferenceLine y={80} stroke="hsl(var(--primary))" strokeDasharray="3 3" opacity={0.5}>
                  </ReferenceLine>
                  <Bar 
                    dataKey="rate" 
                    fill="hsl(var(--primary))" 
                    radius={[6, 6, 0, 0]} 
                    maxBarSize={50}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      )}

      <div>
        <h2 className="text-2xl font-serif font-semibold mb-6">Past Reports</h2>
        {isLoading ? (
          <div className="py-12 text-center text-muted-foreground font-medium">Loading reports...</div>
        ) : reports.length === 0 ? (
          <Card className="border-dashed border-2 border-border shadow-sm bg-card/30 backdrop-blur py-16 text-center rounded-2xl">
            <CardContent className="flex flex-col items-center">
              <div className="w-20 h-20 bg-muted/50 rounded-full flex items-center justify-center mb-6">
                <FileText className="w-10 h-10 text-muted-foreground/60" />
              </div>
              <h3 className="font-serif text-2xl mb-3 text-foreground">No Reports Yet</h3>
              <p className="text-muted-foreground max-w-md text-lg">Generate your first report above to get an AI summary of your accomplishments for the day.</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-8 md:grid-cols-2">
            {reports.map((report) => (
              <Card key={report.id} className="border-border/60 shadow-lg bg-card/80 backdrop-blur-sm hover:shadow-xl transition-all duration-300 rounded-2xl overflow-hidden group">
                {/* Progress bar across top */}
                <div className="w-full h-2 bg-muted">
                  <div 
                    className="h-full bg-primary transition-all duration-1000 ease-out" 
                    style={{ width: `${report.completionRate}%` }} 
                  />
                </div>
                
                <CardHeader className="pb-4">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <CardTitle className="font-serif text-2xl mb-1 text-foreground">{displayDate(report.date)}</CardTitle>
                      <CardDescription className="text-sm font-medium">Generated {displayDate(report.generatedAt)}</CardDescription>
                    </div>
                    {renderStars(report.completionRate)}
                  </div>
                </CardHeader>
                <CardContent className="px-6 pb-6">
                  <div className="mb-6 flex gap-4">
                    <div className="flex-1 bg-background rounded-xl p-4 border border-border shadow-sm text-center">
                      <div className="text-xs text-muted-foreground font-bold uppercase tracking-widest mb-2">Completed</div>
                      <div className="font-serif text-3xl font-bold text-foreground">{report.completedGoals}<span className="text-xl text-muted-foreground">/{report.totalGoals}</span></div>
                    </div>
                    <div className="flex-1 bg-background rounded-xl p-4 border border-border shadow-sm text-center">
                      <div className="text-xs text-muted-foreground font-bold uppercase tracking-widest mb-2">Rate</div>
                      <div className="font-serif text-3xl font-bold text-primary">{Math.round(report.completionRate)}%</div>
                    </div>
                  </div>
                  
                  <div className="bg-muted/30 rounded-xl p-5 border border-border/40">
                    <h4 className="font-bold text-xs text-primary mb-3 uppercase tracking-widest">AI Summary</h4>
                    <p className="text-foreground leading-relaxed text-[15px]">{report.highlights}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
