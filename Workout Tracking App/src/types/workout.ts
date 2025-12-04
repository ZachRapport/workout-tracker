export interface Set {
  sets: number;
  reps: number;
  weight: number | string;
  rpe?: number;
}

export interface Exercise {
  id: string;
  name: string;
  sets: Set[];
}

export interface Workout {
  id: string;
  date: Date;
  exercises: Exercise[];
  notes?: string;
  completed: boolean;
}

export interface WorkoutTemplate {
  id: string;
  name: string;
  exercises: Exercise[];
  notes?: string;
}