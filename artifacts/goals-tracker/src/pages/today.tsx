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
import { Trash2, Plus, Target, Flame, Sparkles } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { cn } from "@/lib/utils";

export default function TodayPage() {
  const date = getTodayDateString();
  const queryClient = useQueryClient();
  const [newGoalTitle, setNewGoalTitle] = useState("");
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
        category: "general"
      }
    }, {
      onSuccess: () => {
        setNewGoalTitle("");
        queryClient.invalidateQueries({ queryKey: getListGoalsQueryKey({ date }) });
        queryClient.invalidateQueries({ queryKey: getGetDailySummaryQueryKey({ date }) });
      }
    });
  };

  const progressPercentage = summary?.completionRate || 0;

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl font-serif text-foreground font-medium">Good morning.</h1>
          <p className="text-muted-foreground mt-2 text-lg">What are your intentions for today?</p>
        </div>
        
        {streak && streak.currentStreak > 0 && (
          <div className="flex items-center gap-2 bg-orange-100 dark:bg-orange-950/30 text-orange-700 dark:text-orange-400 px-4 py-2 rounded-full font-medium shadow-sm">
            <Flame className="w-5 h-5" />
            <span>{streak.currentStreak} day streak</span>
          </div>
        )}
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 space-y-6">
          <Card className="border-none shadow-md overflow-hidden bg-card/50 backdrop-blur">
            <CardHeader className="bg-muted/30 pb-4 border-b border-border/50">
              <CardTitle className="text-xl font-serif flex items-center gap-2">
                <Target className="w-5 h-5 text-primary" /> Today's Goals
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="p-4 border-b border-border/30 bg-card">
                <form onSubmit={handleCreate} className="flex gap-3">
                  <Input 
                    placeholder="Write a new goal..." 
                    value={newGoalTitle}
                    onChange={(e) => setNewGoalTitle(e.target.value)}
                    className="flex-1 bg-transparent border-muted focus-visible:ring-1 focus-visible:ring-primary h-11"
                  />
                  <Select value={newGoalPriority} onValueChange={(v: any) => setNewGoalPriority(v)}>
                    <SelectTrigger className="w-[110px] h-11 border-muted bg-transparent">
                      <SelectValue placeholder="Priority" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low">Low</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="high">High</SelectItem>
                    </SelectContent>
                  </Select>
                  <Button type="submit" disabled={!newGoalTitle.trim() || createGoal.isPending} className="h-11 px-6 shadow-sm">
                    <Plus className="w-4 h-4 mr-2" /> Add
                  </Button>
                </form>
              </div>

              <div className="p-2 min-h-[300px]">
                {isLoadingGoals ? (
                  <div className="flex items-center justify-center h-full text-muted-foreground">Loading goals...</div>
                ) : goals.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-full text-muted-foreground py-12 text-center px-4">
                    <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mb-4">
                      <Sparkles className="w-8 h-8 text-muted-foreground/50" />
                    </div>
                    <p className="font-medium text-foreground">Your day is a blank slate.</p>
                    <p className="text-sm mt-1 max-w-[250px]">Add your first intention above to start making progress.</p>
                  </div>
                ) : (
                  <ul className="space-y-1">
                    {goals.map((goal) => (
                      <li 
                        key={goal.id} 
                        className={cn(
                          "group flex items-center justify-between p-3 rounded-xl transition-all duration-300 border border-transparent",
                          goal.completed ? "bg-muted/30 opacity-70" : "hover:bg-accent/50 hover:border-border/50"
                        )}
                      >
                        <div className="flex items-center gap-4 flex-1 overflow-hidden">
                          <Checkbox 
                            checked={goal.completed} 
                            onCheckedChange={() => handleToggle(goal.id)}
                            className={cn("w-6 h-6 rounded-full border-2 transition-all data-[state=checked]:bg-primary data-[state=checked]:border-primary", 
                              goal.priority === 'high' && !goal.completed && "border-red-400 dark:border-red-500/70"
                            )}
                          />
                          <div className="flex flex-col overflow-hidden">
                            <span className={cn(
                              "text-[15px] transition-all duration-300 truncate",
                              goal.completed ? "line-through text-muted-foreground" : "font-medium text-foreground"
                            )}>
                              {goal.title}
                            </span>
                            {goal.priority === 'high' && !goal.completed && (
                              <span className="text-[10px] uppercase tracking-wider text-red-500 font-semibold mt-0.5">High Priority</span>
                            )}
                          </div>
                        </div>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          onClick={() => handleDelete(goal.id)}
                          className="opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-destructive shrink-0"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="border-none shadow-md bg-card/50 backdrop-blur overflow-hidden relative">
            <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full blur-3xl -mr-10 -mt-10" />
            <CardHeader>
              <CardTitle className="font-serif">Today's Progress</CardTitle>
              <CardDescription>How you're tracking so far</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col items-center justify-center py-6">
              <div className="relative w-40 h-40 flex items-center justify-center mb-6">
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                  <circle 
                    cx="50" cy="50" r="40" 
                    fill="transparent" 
                    stroke="currentColor" 
                    strokeWidth="8" 
                    className="text-muted/50" 
                  />
                  <circle 
                    cx="50" cy="50" r="40" 
                    fill="transparent" 
                    stroke="currentColor" 
                    strokeWidth="8" 
                    strokeDasharray="251.2" 
                    strokeDashoffset={251.2 - (251.2 * progressPercentage) / 100}
                    className="text-primary transition-all duration-1000 ease-out" 
                    strokeLinecap="round"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="text-3xl font-serif font-bold text-foreground">{Math.round(progressPercentage)}%</span>
                  <span className="text-xs text-muted-foreground mt-1 uppercase tracking-wider font-medium">Completed</span>
                </div>
              </div>

              <div className="w-full grid grid-cols-2 gap-4 text-center">
                <div className="bg-background rounded-lg p-3 border border-border/50 shadow-sm">
                  <div className="text-2xl font-bold text-foreground">{summary?.completed || 0}</div>
                  <div className="text-xs text-muted-foreground uppercase tracking-wider mt-1">Done</div>
                </div>
                <div className="bg-background rounded-lg p-3 border border-border/50 shadow-sm">
                  <div className="text-2xl font-bold text-foreground">{summary?.pending || 0}</div>
                  <div className="text-xs text-muted-foreground uppercase tracking-wider mt-1">Pending</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
