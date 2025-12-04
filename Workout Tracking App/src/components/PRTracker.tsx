import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Button } from "./ui/button";
import { ArrowLeft, Search } from "lucide-react";
import { Workout } from "../types/workout";

interface PRTrackerProps {
  workouts: Workout[];
  onClose: () => void;
}

export function PRTracker({ workouts, onClose }: PRTrackerProps) {
  const [searchTerm, setSearchTerm] = useState("");

  // Calculate PRs from all completed workouts
  const calculatePRs = () => {
    const prMap = new Map<string, number>();

    workouts
      .filter((workout) => workout.completed)
      .forEach((workout) => {
        workout.exercises.forEach((exercise) => {
          const exerciseName = exercise.name.toLowerCase();
          exercise.sets.forEach((set) => {
            // Only consider numeric weights
            if (typeof set.weight === "number") {
              const currentPR = prMap.get(exerciseName) || 0;
              if (set.weight > currentPR) {
                prMap.set(exerciseName, set.weight);
              }
            }
          });
        });
      });

    // Convert to array and sort by exercise name
    return Array.from(prMap.entries())
      .map(([name, weight]) => ({ name, weight }))
      .sort((a, b) => a.name.localeCompare(b.name));
  };

  const prs = calculatePRs();

  const filteredPRs = prs.filter((pr) =>
    pr.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-4 sm:space-y-6">
      <Card>
        <CardHeader className="px-4 sm:px-6 py-4 sm:py-6">
          <div className="flex items-center gap-2 sm:gap-3">
            <Button variant="ghost" size="sm" onClick={onClose} className="h-9 w-9 sm:h-8 sm:w-8 p-0">
              <ArrowLeft className="size-4 sm:size-5" />
            </Button>
            <CardTitle className="text-lg sm:text-xl">PR Tracker</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="space-y-4 px-4 sm:px-6">
          <div className="space-y-2">
            <Label htmlFor="search" className="text-sm sm:text-base">Search Exercise</Label>
            <div className="relative">
              <Search className="absolute left-3 top-3.5 sm:top-3 size-4 text-muted-foreground" />
              <Input
                id="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search for an exercise..."
                className="pl-9 h-11 sm:h-10 text-base"
              />
            </div>
          </div>

          <div className="space-y-2">
            {filteredPRs.length === 0 ? (
              <p className="text-center text-muted-foreground py-8 text-sm sm:text-base">
                {searchTerm
                  ? "No exercises found matching your search"
                  : "No personal records yet. Complete some workouts to track your PRs!"}
              </p>
            ) : (
              <div className="space-y-2">
                {filteredPRs.map((pr) => (
                  <div
                    key={pr.name}
                    className="p-3 sm:p-4 rounded-lg border bg-muted/30 flex items-center justify-between"
                  >
                    <span className="capitalize text-sm sm:text-base">{pr.name}</span>
                    <span className="font-bold text-base sm:text-lg">{pr.weight} lbs</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}