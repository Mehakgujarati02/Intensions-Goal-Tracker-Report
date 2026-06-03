import { useState } from "react";
import { 
  useListReports, 
  useGenerateReport,
  getListReportsQueryKey
} from "@workspace/api-client-react";
import { formatDateString, displayDate } from "@/lib/date";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { FileText, CalendarIcon, Loader2 } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { cn } from "@/lib/utils";

export default function ReportsPage() {
  const [date, setDate] = useState<Date>(new Date());
  const queryClient = useQueryClient();
  
  const { data: reports = [], isLoading } = useListReports({
    query: { queryKey: getListReportsQueryKey() }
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

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl font-serif text-foreground font-medium">Reports.</h1>
          <p className="text-muted-foreground mt-2 text-lg">AI-generated summaries of your progress.</p>
        </div>
        
        <div className="flex items-center gap-3">
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" className="border-border/50 shadow-sm font-normal">
                <CalendarIcon className="mr-2 h-4 w-4" />
                {displayDate(formatDateString(date))}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0">
              <Calendar
                mode="single"
                selected={date}
                onSelect={(d) => d && setDate(d)}
                initialFocus
              />
            </PopoverContent>
          </Popover>
          <Button 
            onClick={handleGenerate} 
            disabled={generateReport.isPending}
            className="shadow-sm"
          >
            {generateReport.isPending ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <FileText className="mr-2 h-4 w-4" />
            )}
            Generate
          </Button>
        </div>
      </header>

      {isLoading ? (
        <div className="py-12 text-center text-muted-foreground">Loading reports...</div>
      ) : reports.length === 0 ? (
        <Card className="border-none shadow-sm bg-card/50 backdrop-blur py-12 text-center">
          <CardContent className="flex flex-col items-center">
            <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mb-4">
              <FileText className="w-8 h-8 text-muted-foreground/50" />
            </div>
            <h3 className="font-serif text-xl mb-2">No Reports Yet</h3>
            <p className="text-muted-foreground max-w-sm">Generate your first report to get an AI summary of your accomplishments for the day.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {reports.map((report) => (
            <Card key={report.id} className="border-none shadow-md bg-card/50 backdrop-blur hover:shadow-lg transition-shadow duration-300">
              <CardHeader className="bg-muted/20 border-b border-border/50">
                <CardTitle className="font-serif text-xl">{displayDate(report.date)}</CardTitle>
                <CardDescription>Generated on {displayDate(report.generatedAt)}</CardDescription>
              </CardHeader>
              <CardContent className="p-6">
                <div className="mb-6 flex gap-4">
                  <div className="flex-1 bg-background rounded-lg p-3 border border-border/50 text-center">
                    <div className="text-sm text-muted-foreground mb-1">Completed</div>
                    <div className="font-serif text-2xl font-semibold text-primary">{report.completedGoals}/{report.totalGoals}</div>
                  </div>
                  <div className="flex-1 bg-background rounded-lg p-3 border border-border/50 text-center">
                    <div className="text-sm text-muted-foreground mb-1">Rate</div>
                    <div className="font-serif text-2xl font-semibold text-primary">{Math.round(report.completionRate)}%</div>
                  </div>
                </div>
                
                <div>
                  <h4 className="font-medium text-sm text-muted-foreground mb-2 uppercase tracking-wider">Highlights</h4>
                  <p className="text-foreground leading-relaxed">{report.highlights}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
