import { useState } from "react";
import { Button } from "./ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Label } from "./ui/label";
import { Textarea } from "./ui/textarea";
import { Input } from "./ui/input";
import { ExerciseForm } from "./ExerciseForm";
import { Exercise, Workout } from "../types/workout";
import { X, Save, Plus, Trash2 } from "lucide-react";
import { Badge } from "./ui/badge";
import React from "react";

interface EditWorkoutProps {
  workout: Workout;
  onSave: (id: string, exercises: Exercise[], notes: string, date: Date) => void;
  onCancel: () => void;
  exerciseHistory: string[];
}

export function EditWorkout({ workout, onSave, onCancel, exerciseHistory }: EditWorkoutProps) {
  const [exercises, setExercises] = useState<Exercise[]>(workout.exercises);
  const [notes, setNotes] = useState(workout.notes || "");
  const [date, setDate] = useState(() => {
    const workoutDate = new Date(workout.date);
    return workoutDate.toISOString().split('T')[0];
  });
  const [editingExercises, setEditingExercises] = useState<{[key: string]: boolean}>({});
  const [editedExerciseData, setEditedExerciseData] = useState<{[key: string]: Exercise}>({});

  const handleAddExercise = (exercise: Exercise) => {
    setExercises([...exercises, exercise]);
  };

  const handleRemoveExercise = (id: string) => {
    setExercises(exercises.filter((ex) => ex.id !== id));
    // Clean up editing states
    const newEditingExercises = { ...editingExercises };
    delete newEditingExercises[id];
    setEditingExercises(newEditingExercises);
    const newEditedData = { ...editedExerciseData };
    delete newEditedData[id];
    setEditedExerciseData(newEditedData);
  };

  const handleStartEditingExercise = (exercise: Exercise) => {
    setEditingExercises({ ...editingExercises, [exercise.id]: true });
    setEditedExerciseData({ ...editedExerciseData, [exercise.id]: { ...exercise } });
  };

  const handleCancelEditingExercise = (id: string) => {
    const newEditingExercises = { ...editingExercises };
    delete newEditingExercises[id];
    setEditingExercises(newEditingExercises);
    const newEditedData = { ...editedExerciseData };
    delete newEditedData[id];
    setEditedExerciseData(newEditedData);
  };

  const handleSaveExerciseEdit = (id: string) => {
    const editedExercise = editedExerciseData[id];
    if (editedExercise) {
      setExercises(exercises.map(ex => ex.id === id ? editedExercise : ex));
    }
    const newEditingExercises = { ...editingExercises };
    delete newEditingExercises[id];
    setEditingExercises(newEditingExercises);
  };

  const handleUpdateExerciseName = (id: string, name: string) => {
    setEditedExerciseData({
      ...editedExerciseData,
      [id]: { ...editedExerciseData[id], name }
    });
  };

  const handleUpdateSet = (exerciseId: string, setIndex: number, field: 'sets' | 'reps' | 'weight', value: string) => {
    const exercise = editedExerciseData[exerciseId];
    const newSets = [...exercise.sets];
    
    if (field === 'weight') {
      // Allow "bodyweight" or numeric values
      const lowerValue = value.toLowerCase();
      if (lowerValue === 'bodyweight' || lowerValue === 'bw') {
        newSets[setIndex] = { ...newSets[setIndex], weight: 'Bodyweight' };
      } else {
        newSets[setIndex] = { ...newSets[setIndex], weight: parseFloat(value) || 0 };
      }
    } else {
      newSets[setIndex] = { ...newSets[setIndex], [field]: parseInt(value) || 0 };
    }
    
    setEditedExerciseData({
      ...editedExerciseData,
      [exerciseId]: { ...exercise, sets: newSets }
    });
  };

  const handleAddSet = (exerciseId: string) => {
    const exercise = editedExerciseData[exerciseId];
    setEditedExerciseData({
      ...editedExerciseData,
      [exerciseId]: { ...exercise, sets: [...exercise.sets, { sets: 1, reps: 0, weight: 0 }] }
    });
  };

  const handleRemoveSet = (exerciseId: string, setIndex: number) => {
    const exercise = editedExerciseData[exerciseId];
    if (exercise.sets.length > 1) {
      setEditedExerciseData({
        ...editedExerciseData,
        [exerciseId]: { ...exercise, sets: exercise.sets.filter((_, i) => i !== setIndex) }
      });
    }
  };

  const handleSave = () => {
    if (exercises.length === 0) return;
    onSave(workout.id, exercises, notes, new Date(date));
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Edit Workout</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="edit-workout-date">Workout Date</Label>
          <Input
            id="edit-workout-date"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            required
          />
        </div>

        {exercises.length > 0 && (
          <div className="space-y-2">
            <Label>Current Exercises</Label>
            <div className="space-y-2">
              {exercises.map((exercise) => (
                <div key={exercise.id} className="p-3 rounded-lg border bg-muted/50">
                  {editingExercises[exercise.id] ? (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <Input
                          value={editedExerciseData[exercise.id]?.name || ""}
                          onChange={(e) => handleUpdateExerciseName(exercise.id, e.target.value)}
                          placeholder="Exercise name"
                        />
                        <div className="flex gap-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleSaveExerciseEdit(exercise.id)}
                          >
                            <Save className="size-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleCancelEditingExercise(exercise.id)}
                          >
                            <X className="size-4" />
                          </Button>
                        </div>
                      </div>
                      <div className="space-y-2">
                        <div className="grid grid-cols-4 gap-2 text-sm">
                          <div>Sets</div>
                          <div>Reps</div>
                          <div>Weight</div>
                          <div></div>
                        </div>
                        {editedExerciseData[exercise.id]?.sets.map((set, index) => (
                          <div key={index} className="grid grid-cols-4 gap-2 items-center">
                            <Input
                              type="number"
                              value={set.sets}
                              onChange={(e) => handleUpdateSet(exercise.id, index, 'sets', e.target.value)}
                              min="1"
                            />
                            <Input
                              type="number"
                              value={set.reps}
                              onChange={(e) => handleUpdateSet(exercise.id, index, 'reps', e.target.value)}
                              min="0"
                            />
                            <Input
                              type="text"
                              value={set.weight}
                              onChange={(e) => handleUpdateSet(exercise.id, index, 'weight', e.target.value)}
                            />
                            <div className="flex items-center gap-2">
                              {editedExerciseData[exercise.id].sets.length > 1 && (
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleRemoveSet(exercise.id, index)}
                                >
                                  <X className="size-3" />
                                </Button>
                              )}
                            </div>
                          </div>
                        ))}
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleAddSet(exercise.id)}
                          className="w-full"
                        >
                          <Plus className="size-4 mr-2" />
                          Add Set
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span>{exercise.name}</span>
                        <div className="flex gap-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleStartEditingExercise(exercise)}
                          >
                            <Save className="size-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleRemoveExercise(exercise.id)}
                            className="text-destructive hover:text-destructive"
                          >
                            <Trash2 className="size-4" />
                          </Button>
                        </div>
                      </div>
                      <div className="grid grid-cols-4 gap-2 text-sm">
                        <div>Sets</div>
                        <div>Reps</div>
                        <div>Weight</div>
                        <div></div>
                        {exercise.sets.map((set, index) => (
                          <React.Fragment key={index}>
                            <div>{set.sets}</div>
                            <div>{set.reps}</div>
                            <div>
                              {typeof set.weight === 'string' ? set.weight : `${set.weight} lbs`}
                            </div>
                            <div className="text-muted-foreground">
                              {set.sets > 1 && `(${set.sets} x ${set.reps})`}
                            </div>
                          </React.Fragment>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="pt-4 border-t">
          <ExerciseForm onAddExercise={handleAddExercise} exerciseHistory={exerciseHistory} />
        </div>

        <div className="space-y-2">
          <Label htmlFor="edit-notes">Notes (optional)</Label>
          <Textarea
            id="edit-notes"
            placeholder="Add any notes about this workout..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={3}
          />
        </div>

        <div className="flex gap-2">
          <Button
            onClick={handleSave}
            disabled={exercises.length === 0}
            className="flex-1"
          >
            <Save className="size-4 mr-2" />
            Save Changes
          </Button>
          <Button
            onClick={onCancel}
            variant="outline"
            className="flex-1"
          >
            <X className="size-4 mr-2" />
            Cancel
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}