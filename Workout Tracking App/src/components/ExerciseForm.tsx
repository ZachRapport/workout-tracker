import { useState, useEffect } from "react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Card, CardContent } from "./ui/card";
import { Plus, Minus } from "lucide-react";
import { Exercise, Set } from "../types/workout";

interface ExerciseFormProps {
  onAddExercise: (exercise: Omit<Exercise, "id">) => void;
  exerciseHistory?: string[];
  editingExercise?: Exercise | null;
  onCancelEdit?: () => void;
}

export function ExerciseForm({ 
  onAddExercise, 
  exerciseHistory = [], 
  editingExercise = null,
  onCancelEdit 
}: ExerciseFormProps) {
  const [name, setName] = useState("");
  const [sets, setSets] = useState<Set[]>([
    { sets: 1, reps: 0, weight: 0, rpe: undefined },
    { sets: 1, reps: 0, weight: 0, rpe: undefined },
    { sets: 1, reps: 0, weight: 0, rpe: undefined },
  ]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [filteredSuggestions, setFilteredSuggestions] = useState<string[]>([]);

  // Populate form when editing an exercise
  useEffect(() => {
    if (editingExercise) {
      setName(editingExercise.name);
      setSets(editingExercise.sets.map(set => ({ ...set })));
    }
  }, [editingExercise]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!name || sets.length === 0) return;
    
    // Validate that all sets have values
    const allSetsValid = sets.every(set => {
      const hasSets = set.sets > 0;
      const hasReps = set.reps > 0;
      const hasWeight = typeof set.weight === 'string' 
        ? set.weight.trim().toLowerCase() === 'bodyweight'
        : set.weight >= 0;
      return hasSets && hasReps && hasWeight;
    });
    if (!allSetsValid) return;

    onAddExercise({
      name,
      sets,
    });

    // Reset form
    setName("");
    setSets([
      { sets: 1, reps: 0, weight: 0, rpe: undefined },
      { sets: 1, reps: 0, weight: 0, rpe: undefined },
      { sets: 1, reps: 0, weight: 0, rpe: undefined },
    ]);
  };

  const handleCancel = () => {
    setName("");
    setSets([
      { sets: 1, reps: 0, weight: 0, rpe: undefined },
      { sets: 1, reps: 0, weight: 0, rpe: undefined },
      { sets: 1, reps: 0, weight: 0, rpe: undefined },
    ]);
    if (onCancelEdit) {
      onCancelEdit();
    }
  };

  const addSet = () => {
    setSets([...sets, { sets: 1, reps: 0, weight: 0, rpe: undefined }]);
  };

  const removeSet = (index: number) => {
    if (sets.length > 1) {
      setSets(sets.filter((_, i) => i !== index));
    }
  };

  const updateSet = (index: number, field: 'sets' | 'reps' | 'weight' | 'rpe', value: string) => {
    const newSets = [...sets];
    if (field === 'weight') {
      // Allow "bodyweight" or numeric values
      const lowerValue = value.toLowerCase();
      if (lowerValue === 'bodyweight' || lowerValue === 'bw') {
        newSets[index] = { ...newSets[index], weight: 'Bodyweight' };
      } else {
        newSets[index] = { ...newSets[index], weight: parseFloat(value) || 0 };
      }
    } else if (field === 'rpe') {
      // RPE is optional, can be empty
      const rpeValue = value === '' ? undefined : parseFloat(value);
      newSets[index] = { ...newSets[index], rpe: rpeValue };
    } else {
      newSets[index] = { ...newSets[index], [field]: parseFloat(value) || 0 };
    }
    setSets(newSets);
  };

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setName(value);
    if (value) {
      const suggestions = exerciseHistory.filter((exercise) =>
        exercise.toLowerCase().includes(value.toLowerCase())
      );
      setFilteredSuggestions(suggestions);
      setShowSuggestions(true);
    } else {
      setShowSuggestions(false);
    }
  };

  const handleSuggestionClick = (suggestion: string) => {
    setName(suggestion);
    setShowSuggestions(false);
  };

  return (
    <Card>
      <CardContent className="pt-4 sm:pt-6 px-3 sm:px-6">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2 relative">
            <Label htmlFor="exercise-name" className="text-sm sm:text-base">Exercise Name</Label>
            <Input
              id="exercise-name"
              value={name}
              onChange={handleNameChange}
              onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
              placeholder="e.g., Bench Press"
              required
              className="h-11 sm:h-10 text-base"
            />
            {showSuggestions && filteredSuggestions.length > 0 && (
              <div className="absolute z-10 mt-1 max-h-60 w-full overflow-auto rounded-md bg-popover border py-1 text-sm shadow-lg">
                {filteredSuggestions.map((suggestion) => (
                  <div
                    key={suggestion}
                    className="cursor-pointer select-none px-4 py-3 hover:bg-muted"
                    onClick={() => handleSuggestionClick(suggestion)}
                  >
                    {suggestion}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label className="text-sm sm:text-base">Sets</Label>
              <Button type="button" onClick={addSet} size="sm" variant="outline" className="h-9 sm:h-8">
                <Plus className="size-4 mr-1" />
                <span className="hidden sm:inline">Add Set</span>
                <span className="sm:hidden">Add</span>
              </Button>
            </div>
            
            <div className="space-y-2">
              {sets.map((set, index) => (
                <div key={index} className="flex items-center gap-1.5 sm:gap-2">
                  <div className="flex items-center justify-center w-6 sm:w-8 shrink-0 text-sm sm:text-base">
                    {index + 1}
                  </div>
                  <Input
                    type="number"
                    value={set.sets || ''}
                    onChange={(e) => updateSet(index, 'sets', e.target.value)}
                    placeholder="Sets"
                    min="1"
                    required
                    className="h-11 sm:h-10 text-base"
                  />
                  <Input
                    type="number"
                    value={set.reps || ''}
                    onChange={(e) => updateSet(index, 'reps', e.target.value)}
                    placeholder="Reps"
                    min="1"
                    required
                    className="h-11 sm:h-10 text-base"
                  />
                  <Input
                    type="text"
                    value={set.weight}
                    onChange={(e) => updateSet(index, 'weight', e.target.value)}
                    placeholder="Weight"
                    required
                    className="h-11 sm:h-10 text-base"
                  />
                  <Input
                    type="number"
                    value={set.rpe ?? ''}
                    onChange={(e) => updateSet(index, 'rpe', e.target.value)}
                    placeholder="RPE"
                    min="1"
                    max="10"
                    step="0.5"
                    className="h-11 sm:h-10 text-base w-20"
                  />
                  <Button
                    type="button"
                    onClick={() => removeSet(index)}
                    size="icon"
                    variant="ghost"
                    disabled={sets.length === 1}
                    className="h-11 w-11 sm:h-10 sm:w-10 shrink-0"
                  >
                    <Minus className="size-4" />
                  </Button>
                </div>
              ))}
            </div>
          </div>

          <div className="flex gap-2">
            <Button type="submit" className="flex-1 h-11 sm:h-10 text-sm sm:text-base">
              <Plus className="size-4 mr-2" />
              {editingExercise ? 'Update Exercise' : 'Add Exercise'}
            </Button>
            {editingExercise && onCancelEdit && (
              <Button type="button" variant="outline" onClick={handleCancel} className="flex-1 h-11 sm:h-10 text-sm sm:text-base">
                Cancel
              </Button>
            )}
          </div>
        </form>
      </CardContent>
    </Card>
  );
}