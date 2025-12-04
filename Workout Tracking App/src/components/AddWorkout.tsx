import { Exercise, WorkoutTemplate } from "../types/workout";
import { X, Save, BookTemplate, Trash2, Edit } from "lucide-react";
import { Badge } from "./ui/badge";
import { useState } from "react";
import React from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "./ui/dialog";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Textarea } from "./ui/textarea";
import { ExerciseForm } from "./ExerciseForm";

interface AddWorkoutProps {
  onSaveWorkout: (exercises: Exercise[], notes: string, date: Date) => void;
  exerciseHistory: string[];
  templates: WorkoutTemplate[];
  onSaveTemplate: (name: string, exercises: Exercise[], notes: string) => void;
  onDeleteTemplate: (id: string) => void;
}

export function AddWorkout({
  onSaveWorkout,
  exerciseHistory,
  templates,
  onSaveTemplate,
  onDeleteTemplate,
}: AddWorkoutProps) {
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [notes, setNotes] = useState("");
  const [date, setDate] = useState(() => {
    const today = new Date();
    return today.toISOString().split("T")[0];
  });
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>("");
  const [templateName, setTemplateName] = useState("");
  const [showSaveTemplateDialog, setShowSaveTemplateDialog] = useState(false);
  const [editingExerciseId, setEditingExerciseId] = useState<string | null>(null);

  const handleLoadTemplate = (templateId: string) => {
    const template = templates.find((t) => t.id === templateId);
    if (template) {
      // Deep copy the exercises to avoid modifying the template
      const copiedExercises = template.exercises.map((exercise) => ({
        ...exercise,
        id: crypto.randomUUID(), // New ID for the copied exercise
        sets: exercise.sets.map((set) => ({ ...set })),
      }));
      setExercises(copiedExercises);
      setNotes(template.notes || "");
      setSelectedTemplateId(templateId);
    }
  };

  const handleAddExercise = (exercise: Omit<Exercise, "id">) => {
    if (editingExerciseId) {
      // Update existing exercise
      setExercises(exercises.map(ex =>
        ex.id === editingExerciseId
          ? { ...exercise, id: editingExerciseId }
          : ex
      ));
      setEditingExerciseId(null);
    } else {
      // Add new exercise
      const newExercise: Exercise = {
        ...exercise,
        id: crypto.randomUUID(),
      };
      setExercises([...exercises, newExercise]);
    }
  };

  const handleRemoveExercise = (id: string) => {
    setExercises(exercises.filter((ex) => ex.id !== id));
    if (editingExerciseId === id) {
      setEditingExerciseId(null);
    }
  };

  const handleEditExercise = (id: string) => {
    setEditingExerciseId(id);
  };

  const handleCancelEdit = () => {
    setEditingExerciseId(null);
  };

  const handleSave = () => {
    if (exercises.length === 0) return;
    onSaveWorkout(exercises, notes, new Date(date));
    setExercises([]);
    setNotes("");
    setDate(new Date().toISOString().split("T")[0]);
    setSelectedTemplateId("");
  };

  const handleSaveAsTemplate = () => {
    if (exercises.length === 0 || !templateName.trim()) return;
    onSaveTemplate(templateName, exercises, notes);
    setTemplateName("");
    setShowSaveTemplateDialog(false);
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      <Card>
        <CardHeader className="px-4 sm:px-6 py-4 sm:py-6">
          <CardTitle className="text-lg sm:text-xl">Add New Workout</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 px-4 sm:px-6">
          <div className="space-y-2">
            <Label htmlFor="template-select" className="text-sm sm:text-base">Start from Template (Optional)</Label>
            <div className="flex gap-2">
              <Select value={selectedTemplateId} onValueChange={handleLoadTemplate}>
                <SelectTrigger id="template-select" className="h-11 sm:h-10">
                  <SelectValue placeholder="Select a template..." />
                </SelectTrigger>
                <SelectContent>
                  {templates.map((template) => (
                    <SelectItem key={template.id} value={template.id}>
                      {template.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {selectedTemplateId && (
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => {
                    onDeleteTemplate(selectedTemplateId);
                    setSelectedTemplateId("");
                    setExercises([]);
                    setNotes("");
                  }}
                  className="text-destructive hover:text-destructive h-11 w-11 sm:h-10 sm:w-10"
                >
                  <Trash2 className="size-4" />
                </Button>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="workout-date" className="text-sm sm:text-base">Workout Date</Label>
            <Input
              id="workout-date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
              className="h-11 sm:h-10 text-base"
            />
          </div>

          <ExerciseForm 
            onAddExercise={handleAddExercise} 
            exerciseHistory={exerciseHistory}
            editingExercise={editingExerciseId ? exercises.find(ex => ex.id === editingExerciseId) : null}
            onCancelEdit={handleCancelEdit}
          />

          {exercises.length > 0 && (
            <div className="space-y-3 pt-4">
              <Label className="text-sm sm:text-base">Exercises Added ({exercises.length})</Label>
              <div className="space-y-2">
                {exercises.map((exercise) => (
                  <div
                    key={exercise.id}
                    className="p-3 rounded-lg border bg-muted/50 space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm sm:text-base">{exercise.name}</span>
                      <div className="flex gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleEditExercise(exercise.id)}
                          className="h-9 w-9 sm:h-8 sm:w-8 p-0"
                        >
                          <Edit className="size-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleRemoveExercise(exercise.id)}
                          className="h-9 w-9 sm:h-8 sm:w-8 p-0"
                        >
                          <X className="size-4" />
                        </Button>
                      </div>
                    </div>
                    <div className="grid grid-cols-5 gap-2 text-xs sm:text-sm">
                      <div>Sets</div>
                      <div>Reps</div>
                      <div>Weight</div>
                      <div>RPE</div>
                      <div></div>
                      {exercise.sets.map((set, index) => (
                        <React.Fragment key={index}>
                          <div>{set.sets}</div>
                          <div>{set.reps}</div>
                          <div>
                            {typeof set.weight === "string"
                              ? set.weight
                              : `${set.weight} lbs`}
                          </div>
                          <div>{set.rpe || '-'}</div>
                          <div className="text-muted-foreground">
                            {set.sets > 1 && `(${set.sets} x ${set.reps})`}
                          </div>
                        </React.Fragment>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="notes" className="text-sm sm:text-base">Workout Notes (Optional)</Label>
            <Textarea
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="How did you feel? Any observations?"
              rows={3}
              className="text-base resize-none"
            />
          </div>

          <div className="flex flex-col sm:flex-row gap-2">
            <Button
              onClick={handleSave}
              disabled={exercises.length === 0}
              className="flex-1 h-11 sm:h-10 text-sm sm:text-base"
            >
              <Save className="size-4 mr-2" />
              Save Workout
            </Button>

            <Dialog open={showSaveTemplateDialog} onOpenChange={setShowSaveTemplateDialog}>
              <DialogTrigger asChild>
                <Button
                  variant="outline"
                  disabled={exercises.length === 0}
                  className="h-11 sm:h-10 text-sm sm:text-base"
                >
                  <BookTemplate className="size-4 mr-2" />
                  Save as Template
                </Button>
              </DialogTrigger>
              <DialogContent className="mx-4 sm:mx-0 max-w-[calc(100vw-2rem)] sm:max-w-lg">
                <DialogHeader>
                  <DialogTitle>Save as Template</DialogTitle>
                  <DialogDescription>
                    Give your workout template a name to reuse it later.
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="template-name">Template Name</Label>
                    <Input
                      id="template-name"
                      value={templateName}
                      onChange={(e) => setTemplateName(e.target.value)}
                      placeholder="e.g., Upper Body Day, Leg Day, etc."
                      className="h-11 sm:h-10 text-base"
                    />
                  </div>
                </div>
                <DialogFooter className="flex-col sm:flex-row gap-2">
                  <Button
                    variant="outline"
                    onClick={() => {
                      setShowSaveTemplateDialog(false);
                      setTemplateName("");
                    }}
                    className="h-11 sm:h-10 text-sm sm:text-base w-full sm:w-auto"
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={handleSaveAsTemplate}
                    disabled={!templateName.trim()}
                    className="h-11 sm:h-10 text-sm sm:text-base w-full sm:w-auto"
                  >
                    Save Template
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}