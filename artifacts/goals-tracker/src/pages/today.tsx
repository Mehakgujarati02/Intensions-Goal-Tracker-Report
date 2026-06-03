import { useState, useMemo } from "react";
import { 
  useListGoals, 
  useGetDailySummary, 
  useGetStreak,
  useToggleGoal,
  useDeleteGoal,
  useCreateGoal,
  getListGoalsQueryKey,
  getGetDailySummaryQueryKey,
  getGetStreakQueryKey
} from "@workspace/api-client-react";
import { getTodayDateString } from "@/lib/date";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Trash2, Plus, Target, Flame, Sparkles, Circle } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { cn } from "@/lib/utils";

export default function TodayPage() {
  const date = getTodayDateString();
  const queryClient = useQueryClient();
  const [newGoalTitle, setNewGoalTitle] = useState("");
  const [newCategory, setNewCategory] = useState("");
  const [newGoalPriority, setNewGoalPriority] = useState<"low" | "medium" | "high">("medium");

  const { data: goals = [], isLoading: isLoadingGoals } = useListGoals(
    { date },
    { query: { queryKey: getListGoalsQueryKey({ date }) } }
  );
  
  const { data: summary } = useGetDailySummary(
    { date },
    { query: { queryKey: getGetDailySummaryQueryKey({ date }) } }
  );

  const { data: streak } = useGetStreak({
    query: { queryKey: getGetStreakQueryKey() }
  });

  const toggleGoal = useToggleGoal();
  const deleteGoal = useDeleteGoal();
  const createGoal = useCreateGoal();

  const handleToggle = (id: number) => {
    toggleGoal.mutate({ id }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListGoalsQueryKey({ date }) });
        queryClient.invalidateQueries({ queryKey: getGetDailySummaryQueryKey({ date }) });
        queryClient.invalidateQueries({ queryKey: getGetStreakQueryKey() });
      }
    });
  };

  const handleDelete = (id: number) => {
    deleteGoal.mutate({ id }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListGoalsQueryKey({ date }) });
        queryClient.invalidateQueries({ queryKey: getGetDailySummaryQueryKey({ date }) });
      }
    });
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGoalTitle.trim()) return;

    createGoal.mutate({
      data: {
        title: newGoalTitle.trim(),
        date,
        priority: newGoalPriority,
        category: newCategory.trim() || "general"
      }
    }, {
      onSuccess: () => {
        setNewGoalTitle("");
        setNewCategory("");
        queryClient.invalidateQueries({ queryKey: getListGoalsQueryKey({ date }) });
        queryClient.invalidateQueries({ queryKey: getGetDailySummaryQueryKey({ date }) });
      }
    });
  };

  const progressPercentage = summary?.completionRate || 0;

  const greeting = useMemo(() => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning.";
    if (hour < 17) return "Good afternoon.";
    return "Good evening.";
  }, []);

  const getPriorityColor = (priority: string) => {
    if (priority === 'high') return 'bg-red-500';
    if (priority === 'medium') return 'bg-amber-500';
    return 'bg-green-500';
  };

  return (
    <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-5xl font-serif text-foreground font-semibold tracking-tight">{greeting}</h1>
          <p className="text-muted-foreground mt-3 text-xl font-medium">What are your intentions for today?</p>
        </div>
        
        {streak && streak.currentStreak > 0 && (
          <div className="flex items-center gap-2 bg-gradient-to-r from-orange-100 to-amber-100 dark:from-orange-950/40 dark:to-amber-950/40 text-orange-700 dark:text-orange-400 px-5 py-2.5 rounded-full font-bold shadow-sm border border-orange-200/50 dark:border-orange-800/30">
            <Flame className="w-5 h-5 fill-orange-500" />
            <span>{streak.currentStreak} day streak</span>
          </div>
        )}
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <Card className="border-border/60 shadow-xl overflow-hidden bg-card/80 backdrop-blur-sm rounded-2xl">
            <CardHeader className="bg-muted/20 pb-5 border-b border-border/40">
              <CardTitle className="text-2xl font-serif flex items-center gap-3">
                <Target className="w-6 h-6 text-primary" /> Today's Goals
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="p-5 border-b border-border/30 bg-background/50">
                <form onSubmit={handleCreate} className="flex flex-wrap md:flex-nowrap gap-3">
                  <Input 
                    placeholder="Write a new goal..." 
                    value={newGoalTitle}
                    onChange={(e) => setNewGoalTitle(e.target.value)}
                    className="flex-1 bg-background border-muted-foreground/20 focus-visible:ring-2 focus-visible:ring-primary h-12 rounded-xl text-base shadow-sm hover:border-primary/50 transition-colors"
                  />
                  <div className="flex gap-3 w-full md:w-auto">
                    <Input 
                      placeholder="Category" 
                      value={newCategory}
                      onChange={(e) => setNewCategory(e.target.value)}
                      className="w-full md:w-[120px] bg-background border-muted-foreground/20 h-12 rounded-xl shadow-sm"
                    />
                    <Select value={newGoalPriority} onValueChange={(v: any) => setNewGoalPriority(v)}>
                      <SelectTrigger className="w-full md:w-[110px] h-12 border-muted-foreground/20 bg-background rounded-xl shadow-sm">
                        <SelectValue placeholder="Priority" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="low">Low</SelectItem>
                        <SelectItem value="medium">Medium</SelectItem>
                        <SelectItem value="high">High</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <Button type="submit" disabled={!newGoalTitle.trim() || createGoal.isPending} className="h-12 px-8 rounded-xl shadow-md w-full md:w-auto font-semibold text-base">
                    <Plus className="w-5 h-5 mr-2" /> Add
                  </Button>
                </form>
              </div>

              <div className="p-4 min-h-[350px]">
                {isLoadingGoals ? (
                  <div className="flex items-center justify-center h-full text-muted-foreground">Loading goals...</div>
                ) : goals.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-full text-muted-foreground py-16 text-center px-4 animate-float">
                    <div className="relative mb-6">
                      <div className="absolute inset-0 bg-primary/20 blur-2xl rounded-full" />
                      <Sparkles className="w-16 h-16 text-primary relative z-10" strokeWidth={1.5} />
                    </div>
                    <p className="font-serif text-2xl text-foreground mb-2">Your day is a blank slate.</p>
                    <p className="text-base mt-1 max-w-[300px]">Add your first intention above to start making progress.</p>
                  </div>
                ) : (
                  <ul className="space-y-3">
                    {goals.map((goal) => (
                      <li 
                        key={goal.id} 
                        className={cn(
                          "group relative flex items-center justify-between p-4 rounded-2xl transition-all duration-500 border overflow-hidden",
                          goal.completed ? "bg-muted/40 border-border/30 opacity-60 scale-[0.98]" : "bg-background border-border shadow-sm hover:shadow-md hover:border-primary/30"
                        )}
                      >
                        <div className={cn("absolute left-0 top-0 bottom-0 w-[4px] transition-all duration-300", getPriorityColor(goal.priority), goal.completed && "opacity-30")} />
                        
                        <div className="flex items-center gap-5 flex-1 pl-2">
                          <Checkbox 
                            checked={goal.completed} 
                            onCheckedChange={() => handleToggle(goal.id)}
                            className={cn("w-7 h-7 rounded-full border-2 transition-all duration-300 data-[state=checked]:bg-primary data-[state=checked]:border-primary", 
                              !goal.completed && "border-muted-foreground/40 hover:border-primary"
                            )}
                          />
                          <div className="flex flex-col">
                            <span className={cn(
                              "text-lg transition-all duration-500",
                              goal.completed ? "line-through text-muted-foreground" : "font-medium text-foreground"
                            )}>
                              {goal.title}
                            </span>
                            {goal.category && (
                              <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mt-1">
                                {goal.category}
                              </span>
                            )}
                          </div>
                        </div>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          onClick={() => handleDelete(goal.id)}
                          className="opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-destructive hover:bg-destructive/10 shrink-0"
                        >
                          <Trash2 className="w-5 h-5" />
                        </Button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-8">
          <Card className="border-border/60 shadow-xl bg-card/80 backdrop-blur-sm overflow-hidden relative rounded-2xl">
            <div className="absolute top-0 right-0 w-40 h-40 bg-primary/10 rounded-full blur-[40px] -mr-10 -mt-10 pointer-events-none" />
            <CardHeader className="pb-2">
              <CardTitle className="font-serif text-2xl">Today's Progress</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col items-center justify-center py-8">
              <div className="relative w-48 h-48 md:w-56 md:h-56 flex items-center justify-center mb-8">
                <svg className="w-full h-full transform -rotate-90 drop-shadow-sm" viewBox="0 0 100 100">
                  <circle 
                    cx="50" cy="50" r="40" 
                    fill="transparent" 
                    stroke="currentColor" 
                    strokeWidth="6" 
                    className="text-muted/60" 
                  />
                  <circle 
                    cx="50" cy="50" r="40" 
                    fill="transparent" 
                    stroke="currentColor" 
                    strokeWidth="6" 
                    strokeDasharray="251.2" 
                    strokeDashoffset={251.2 - (251.2 * progressPercentage) / 100}
                    className="text-primary transition-all duration-1000 ease-out" 
                    strokeLinecap="round"
                  />
                </svg>
                
                {/* Progress Dot */}
                {progressPercentage > 0 && progressPercentage < 100 && (
                  <div 
                    className="absolute w-3 h-3 bg-primary rounded-full shadow-[0_0_8px_rgba(var(--primary),0.8)] transition-all duration-1000 ease-out z-10"
                    style={{
                      top: '50%',
                      left: '50%',
                      transform: `translate(-50%, -50%) rotate(${progressPercentage * 3.6 - 90}deg) translate(40px) rotate(${-(progressPercentage * 3.6 - 90)}deg)`
                    }}
                  >
                    <div className="absolute inset-0 rounded-full bg-primary animate-pulse-dot" />
                  </div>
                )}
                
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="text-5xl font-serif font-bold text-foreground tracking-tighter">{Math.round(progressPercentage)}%</span>
                  <span className="text-sm text-muted-foreground mt-2 uppercase tracking-widest font-bold">Completed</span>
                </div>
              </div>

              <div className="w-full grid grid-cols-2 gap-5 text-center">
                <div className="bg-background rounded-xl p-4 border border-border shadow-sm">
                  <div className="text-3xl font-serif font-bold text-foreground">{summary?.completed || 0}</div>
                  <div className="text-xs text-muted-foreground uppercase tracking-widest font-bold mt-2">Done</div>
                </div>
                <div className="bg-background rounded-xl p-4 border border-border shadow-sm">
                  <div className="text-3xl font-serif font-bold text-foreground">{summary?.pending || 0}</div>
                  <div className="text-xs text-muted-foreground uppercase tracking-widest font-bold mt-2">Pending</div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* 7-day mini heatmap */}
          {streak && streak.last7Days && streak.last7Days.length > 0 && (
            <Card className="border-border/60 shadow-md bg-card/80 backdrop-blur-sm rounded-2xl">
              <CardHeader className="py-4">
                <CardTitle className="font-serif text-lg">Last 7 Days</CardTitle>
              </CardHeader>
              <CardContent className="pb-6">
                <div className="flex justify-between items-end gap-1">
                  {streak.last7Days.map((day, i) => {
                    const d = new Date(day.date + 'T12:00:00');
                    const initial = d.toLocaleDateString('en-US', { weekday: 'narrow' })[0];
                    const rate = day.completionRate;
                    
                    let bgClass = "bg-muted";
                    if (rate > 0) bgClass = "bg-primary/30";
                    if (rate >= 0.5) bgClass = "bg-primary/60";
                    if (rate >= 1) bgClass = "bg-primary";

                    return (
                      <div key={i} className="flex flex-col items-center gap-2 group">
                        <span className="text-[10px] font-bold text-muted-foreground uppercase">{initial}</span>
                        <div 
                          className={cn("w-8 h-8 rounded-md transition-colors duration-300 shadow-sm", bgClass)}
                          title={`${Math.round(rate * 100)}% on ${day.date}`}
                        />
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
