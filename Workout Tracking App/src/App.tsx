import { useState, useEffect } from "react";
import { AddWorkout } from "./components/AddWorkout";
import { WorkoutList } from "./components/WorkoutList";
import { EditWorkout } from "./components/EditWorkout";
import { PRTracker } from "./components/PRTracker";
import { ThemeSelector } from "./components/ThemeSelector";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./components/ui/tabs";
import { Card, CardContent } from "./components/ui/card";
import { Dumbbell, TrendingUp } from "lucide-react";
import { Workout, Exercise, WorkoutTemplate } from "./types/workout";
import { registerServiceWorker } from "./register-sw";

function App() {
  const [workouts, setWorkouts] = useState<Workout[]>(() => {
    const saved = localStorage.getItem("workouts");
    return saved ? JSON.parse(saved) : [];
  });
  const [templates, setTemplates] = useState<WorkoutTemplate[]>(() => {
    const saved = localStorage.getItem("workoutTemplates");
    return saved ? JSON.parse(saved) : [];
  });
  const [editingWorkoutId, setEditingWorkoutId] = useState<string | null>(null);
  const [showPRTracker, setShowPRTracker] = useState(false);

  // Register service worker for PWA
  useEffect(() => {
    registerServiceWorker();
  }, []);

  // Extract unique exercise names from all workouts
  const exerciseHistory = Array.from(
    new Set(
      workouts.flatMap(workout => 
        workout.exercises.map(exercise => exercise.name)
      )
    )
  ).sort();

  useEffect(() => {
    localStorage.setItem("workouts", JSON.stringify(workouts));
  }, [workouts]);

  useEffect(() => {
    localStorage.setItem("workoutTemplates", JSON.stringify(templates));
  }, [templates]);

  const handleSaveWorkout = (exercises: Exercise[], notes: string, date: Date) => {
    const workoutDate = new Date(date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    workoutDate.setHours(0, 0, 0, 0);
    
    const newWorkout: Workout = {
      id: crypto.randomUUID(),
      date: workoutDate,
      exercises,
      notes,
      completed: workoutDate <= today,
    };
    setWorkouts([newWorkout, ...workouts]);
  };

  const handleDeleteWorkout = (id: string) => {
    setWorkouts(workouts.filter((workout) => workout.id !== id));
  };

  const handleUpdateWorkout = (id: string, updatedWorkout: Partial<Workout>) => {
    setWorkouts(workouts.map(workout => 
      workout.id === id ? { ...workout, ...updatedWorkout } : workout
    ));
  };

  const handleCompleteWorkout = (id: string) => {
    setWorkouts(workouts.map(workout =>
      workout.id === id ? { ...workout, completed: true } : workout
    ));
  };

  const handleEditWorkout = (id: string) => {
    setEditingWorkoutId(id);
  };

  const handleSaveEdit = (id: string, exercises: Exercise[], notes: string, date: Date) => {
    const workoutDate = new Date(date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    workoutDate.setHours(0, 0, 0, 0);
    
    setWorkouts(workouts.map(workout =>
      workout.id === id 
        ? { ...workout, exercises, notes, date: workoutDate, completed: workoutDate <= today }
        : workout
    ));
    setEditingWorkoutId(null);
  };

  const handleCancelEdit = () => {
    setEditingWorkoutId(null);
  };

  const handleSaveTemplate = (name: string, exercises: Exercise[], notes: string) => {
    const newTemplate: WorkoutTemplate = {
      id: crypto.randomUUID(),
      name,
      exercises,
      notes,
    };
    setTemplates([...templates, newTemplate]);
  };

  const handleDeleteTemplate = (id: string) => {
    setTemplates(templates.filter(template => template.id !== id));
  };

  const handleExportCSV = () => {
    // Only export completed workouts
    const completedWorkouts = workouts.filter(w => w.completed);
    
    if (completedWorkouts.length === 0) {
      return;
    }

    // Create CSV content
    const headers = ['Date', 'Exercise', 'Set Number', 'Sets', 'Reps', 'Weight', 'Notes'];
    const rows = [headers.join(',')];

    completedWorkouts
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      .forEach(workout => {
        const dateStr = new Date(workout.date).toLocaleDateString();
        const notes = workout.notes ? `"${workout.notes.replace(/"/g, '""')}"` : '';
        
        workout.exercises.forEach(exercise => {
          exercise.sets.forEach((set, index) => {
            const weight = typeof set.weight === 'string' ? set.weight : `${set.weight} lbs`;
            const row = [
              dateStr,
              `"${exercise.name}"`,
              index + 1,
              set.sets,
              set.reps,
              weight,
              index === 0 ? notes : '' // Only include notes on first row
            ];
            rows.push(row.join(','));
          });
        });
      });

    // Create blob and download
    const csvContent = rows.join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    
    link.setAttribute('href', url);
    link.setAttribute('download', `workout-history-${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const completedWorkouts = workouts
    .filter(w => w.completed)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  
  const upcomingWorkouts = workouts
    .filter(w => !w.completed)
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  const totalWorkouts = completedWorkouts.length;
  const totalExercises = completedWorkouts.reduce(
    (sum, workout) => sum + workout.exercises.length,
    0
  );

  const editingWorkout = editingWorkoutId 
    ? workouts.find(w => w.id === editingWorkoutId)
    : null;

  return (
    <div className="min-h-screen bg-background">
      <div className="container max-w-4xl mx-auto py-4 sm:py-8 px-3 sm:px-4">
        <div className="mb-6 sm:mb-8">
          <div className="flex items-center gap-2 sm:gap-3 mb-2">
            <Dumbbell className="size-6 sm:size-8" />
            <h1 className="text-xl sm:text-2xl">Workout Tracker</h1>
          </div>
          <p className="text-sm sm:text-base text-muted-foreground">
            Track your exercises, sets, reps, and weights
          </p>
          <div className="flex gap-2 sm:gap-4 mt-4">
            <div className="px-3 sm:px-4 py-2 rounded-lg bg-muted flex-1 sm:flex-initial">
              <p className="text-xs sm:text-sm text-muted-foreground">Upcoming</p>
              <p className="text-xl sm:text-2xl">{upcomingWorkouts.length}</p>
            </div>
            <div 
              className="px-3 sm:px-4 py-2 rounded-lg bg-muted cursor-pointer hover:bg-muted/80 transition-colors flex-1 sm:flex-initial"
              onClick={() => setShowPRTracker(!showPRTracker)}
            >
              <p className="text-xs sm:text-sm text-muted-foreground">PR Tracker</p>
              <p className="text-base sm:text-xl">View Records</p>
            </div>
          </div>
        </div>

        {showPRTracker ? (
          <PRTracker workouts={workouts} onClose={() => setShowPRTracker(false)} />
        ) : (
          <Tabs defaultValue="add" className="w-full">
            <TabsList className="grid w-full grid-cols-3 h-auto">
              <TabsTrigger value="add" className="text-xs sm:text-sm py-2 sm:py-2.5">Add Workout</TabsTrigger>
              <TabsTrigger value="upcoming" className="text-xs sm:text-sm py-2 sm:py-2.5">Upcoming</TabsTrigger>
              <TabsTrigger value="history" className="text-xs sm:text-sm py-2 sm:py-2.5">History</TabsTrigger>
            </TabsList>
            <TabsContent value="add" className="mt-4 sm:mt-6">
              <AddWorkout 
                onSaveWorkout={handleSaveWorkout} 
                exerciseHistory={exerciseHistory}
                templates={templates}
                onSaveTemplate={handleSaveTemplate}
                onDeleteTemplate={handleDeleteTemplate}
              />
            </TabsContent>
            <TabsContent value="upcoming" className="mt-4 sm:mt-6">
              {editingWorkout && editingWorkoutId ? (
                <EditWorkout
                  workout={editingWorkout}
                  onSave={handleSaveEdit}
                  onCancel={handleCancelEdit}
                  exerciseHistory={exerciseHistory}
                />
              ) : (
                <WorkoutList
                  workouts={upcomingWorkouts}
                  onDeleteWorkout={handleDeleteWorkout}
                  onUpdateWorkout={handleUpdateWorkout}
                  onCompleteWorkout={handleCompleteWorkout}
                  onEditWorkout={handleEditWorkout}
                  isUpcoming={true}
                />
              )}
            </TabsContent>
            <TabsContent value="history" className="mt-4 sm:mt-6">
              {editingWorkout && editingWorkoutId && !editingWorkout.completed ? null : editingWorkout && editingWorkoutId ? (
                <EditWorkout
                  workout={editingWorkout}
                  onSave={handleSaveEdit}
                  onCancel={handleCancelEdit}
                  exerciseHistory={exerciseHistory}
                />
              ) : (
                <WorkoutList
                  workouts={completedWorkouts}
                  onDeleteWorkout={handleDeleteWorkout}
                  onUpdateWorkout={handleUpdateWorkout}
                  onEditWorkout={handleEditWorkout}
                  isUpcoming={false}
                  onExportCSV={handleExportCSV}
                />
              )}
            </TabsContent>
          </Tabs>
        )}
        
        <div className="mt-8 sm:mt-10">
          <ThemeSelector />
        </div>
      </div>
    </div>
  );
}

export default App;