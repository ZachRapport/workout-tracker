import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { Calendar, Dumbbell, Trash2, Edit2, Check, X, CheckCircle, Edit } from "lucide-react";
import { Workout } from "../types/workout";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import React from "react";
import { useState } from "react";

interface WorkoutCardProps {
  workout: Workout;
  onDelete: (id: string) => void;
  onUpdate: (id: string, updatedWorkout: Partial<Workout>) => void;
  onComplete?: (id: string) => void;
  isUpcoming: boolean;
  onEditWorkout?: (id: string) => void;
}

export function WorkoutCard({ workout, onDelete, onUpdate, onComplete, isUpcoming, onEditWorkout }: WorkoutCardProps) {
  const [isEditingDate, setIsEditingDate] = useState(false);
  const [editedDate, setEditedDate] = useState(() => {
    const date = new Date(workout.date);
    return date.toISOString().split('T')[0];
  });

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const handleSaveDate = () => {
    onUpdate(workout.id, { date: new Date(editedDate) });
    setIsEditingDate(false);
  };

  const handleCancelEdit = () => {
    const date = new Date(workout.date);
    setEditedDate(date.toISOString().split('T')[0]);
    setIsEditingDate(false);
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="space-y-1 flex-1">
            {isEditingDate ? (
              <div className="flex items-center gap-2">
                <Input
                  type="date"
                  value={editedDate}
                  onChange={(e) => setEditedDate(e.target.value)}
                  className="max-w-xs"
                />
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleSaveDate}
                >
                  <Check className="size-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleCancelEdit}
                >
                  <X className="size-4" />
                </Button>
              </div>
            ) : (
              <CardTitle className="flex items-center gap-2">
                <Calendar className="size-5" />
                {formatDate(workout.date)}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setIsEditingDate(true)}
                  className="ml-2"
                >
                  <Edit2 className="size-4" />
                </Button>
              </CardTitle>
            )}
            {workout.notes && (
              <p className="text-sm text-muted-foreground">{workout.notes}</p>
            )}
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onDelete(workout.id)}
            className="text-destructive hover:text-destructive"
          >
            <Trash2 className="size-4" />
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {workout.exercises.map((exercise) => (
            <div
              key={exercise.id}
              className="p-3 rounded-lg border bg-muted/50 space-y-2"
            >
              <div className="flex items-center gap-3">
                <Dumbbell className="size-4 text-muted-foreground" />
                <span>{exercise.name}</span>
              </div>
              <div className="grid grid-cols-5 gap-2 text-sm pl-7">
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
                      {typeof set.weight === 'string' ? set.weight : `${set.weight} lbs`}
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
          
          {isUpcoming && onComplete && (
            <Button 
              onClick={() => onComplete(workout.id)}
              className="w-full mt-4"
              variant="default"
            >
              <CheckCircle className="size-4 mr-2" />
              Mark as Complete
            </Button>
          )}
          
          {onEditWorkout && (
            <Button 
              onClick={() => onEditWorkout(workout.id)}
              className="w-full mt-4"
              variant="default"
            >
              <Edit className="size-4 mr-2" />
              Edit Workout
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}