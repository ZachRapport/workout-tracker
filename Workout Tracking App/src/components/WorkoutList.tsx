import { WorkoutCard } from "./WorkoutCard";
import { Workout } from "../types/workout";
import { Trophy, CalendarClock, ChevronDown, ChevronRight, Download } from "lucide-react";
import { useState } from "react";
import { Button } from "./ui/button";

interface WorkoutListProps {
  workouts: Workout[];
  onDeleteWorkout: (id: string) => void;
  onUpdateWorkout: (id: string, updatedWorkout: Partial<Workout>) => void;
  onCompleteWorkout?: (id: string) => void;
  onEditWorkout?: (id: string) => void;
  isUpcoming: boolean;
  onExportCSV?: () => void;
}

export function WorkoutList({ 
  workouts, 
  onDeleteWorkout, 
  onUpdateWorkout,
  onCompleteWorkout,
  onEditWorkout,
  isUpcoming,
  onExportCSV
}: WorkoutListProps) {
  const [expandedYears, setExpandedYears] = useState<Set<number>>(new Set());

  const toggleYear = (year: number) => {
    const newExpanded = new Set(expandedYears);
    if (newExpanded.has(year)) {
      newExpanded.delete(year);
    } else {
      newExpanded.add(year);
    }
    setExpandedYears(newExpanded);
  };

  if (workouts.length === 0) {
    return (
      <div className="text-center py-12">
        {isUpcoming ? (
          <>
            <CalendarClock className="size-12 mx-auto text-muted-foreground mb-4" />
            <p className="text-muted-foreground">
              No upcoming workouts scheduled. Add a future workout to get started!
            </p>
          </>
        ) : (
          <>
            <Trophy className="size-12 mx-auto text-muted-foreground mb-4" />
            <p className="text-muted-foreground">
              No workouts yet. Start by adding your first workout!
            </p>
          </>
        )}
      </div>
    );
  }

  // Group workouts by year for History view
  if (!isUpcoming) {
    const workoutsByYear = workouts.reduce((acc, workout) => {
      const year = new Date(workout.date).getFullYear();
      if (!acc[year]) {
        acc[year] = [];
      }
      acc[year].push(workout);
      return acc;
    }, {} as Record<number, Workout[]>);

    const years = Object.keys(workoutsByYear)
      .map(Number)
      .sort((a, b) => b - a); // Most recent year first

    return (
      <div className="space-y-4">
        {onExportCSV && (
          <Button
            onClick={onExportCSV}
            variant="outline"
            className="w-full h-11 sm:h-10 text-sm sm:text-base"
          >
            <Download className="size-4 mr-2" />
            Export History as CSV
          </Button>
        )}
        {years.map((year) => {
          const isExpanded = expandedYears.has(year);
          const yearWorkouts = workoutsByYear[year];
          
          return (
            <div key={year} className="space-y-4">
              <button
                onClick={() => toggleYear(year)}
                className="flex items-center gap-2 w-full p-4 rounded-lg bg-muted hover:bg-muted/80 transition-colors"
              >
                {isExpanded ? (
                  <ChevronDown className="size-5" />
                ) : (
                  <ChevronRight className="size-5" />
                )}
                <span className="text-xl">{year}</span>
                <span className="text-sm text-muted-foreground ml-2">
                  ({yearWorkouts.length} workout{yearWorkouts.length !== 1 ? 's' : ''})
                </span>
              </button>
              
              {isExpanded && (
                <div className="space-y-4 ml-4">
                  {yearWorkouts.map((workout) => (
                    <WorkoutCard
                      key={workout.id}
                      workout={workout}
                      onDelete={onDeleteWorkout}
                      onUpdate={onUpdateWorkout}
                      onComplete={onCompleteWorkout}
                      onEditWorkout={onEditWorkout}
                      isUpcoming={isUpcoming}
                    />
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    );
  }

  // Default view for Upcoming workouts
  return (
    <div className="space-y-4">
      {workouts.map((workout) => (
        <WorkoutCard
          key={workout.id}
          workout={workout}
          onDelete={onDeleteWorkout}
          onUpdate={onUpdateWorkout}
          onComplete={onCompleteWorkout}
          onEditWorkout={onEditWorkout}
          isUpcoming={isUpcoming}
        />
      ))}
      {onExportCSV && (
        <Button
          onClick={onExportCSV}
          className="w-full"
        >
          <Download className="size-5 mr-2" />
          Export CSV
        </Button>
      )}
    </div>
  );
}