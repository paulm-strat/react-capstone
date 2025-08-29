import createContextHook from "@nkzw/create-context-hook";
import { useState, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { WORKOUT_TEMPLATES } from "@/constants/workout-templates";

export interface WorkoutSet {
  reps: number;
  weight: number;
  completed: boolean;
}

export interface WorkoutExercise {
  id: string;
  name: string;
  sets: WorkoutSet[];
  restTime: number;
}

export interface Workout {
  id: string;
  name: string;
  date: string;
  duration: number;
  exercises: WorkoutExercise[];
  completed: boolean;
}

export interface WorkoutTemplate {
  id: string;
  name: string;
  category: string;
  exercises: {
    name: string;
    sets: number;
    reps: number;
    weight: number;
    restTime: number;
  }[];
  estimatedDuration: number;
}

const STORAGE_KEYS = {
  WORKOUT_HISTORY: "fitness_workout_history",
  WORKOUT_TEMPLATES: "fitness_workout_templates",
  ACTIVE_WORKOUT: "fitness_active_workout",
};

export const [FitnessProvider, useFitness] = createContextHook(() => {
  const [workoutHistory, setWorkoutHistory] = useState<Workout[]>([]);
  const [workoutTemplates, setWorkoutTemplates] = useState<WorkoutTemplate[]>(WORKOUT_TEMPLATES);
  const [activeWorkout, setActiveWorkout] = useState<Workout | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [historyData, templatesData, activeData] = await Promise.all([
        AsyncStorage.getItem(STORAGE_KEYS.WORKOUT_HISTORY),
        AsyncStorage.getItem(STORAGE_KEYS.WORKOUT_TEMPLATES),
        AsyncStorage.getItem(STORAGE_KEYS.ACTIVE_WORKOUT),
      ]);

      if (historyData) {
        setWorkoutHistory(JSON.parse(historyData));
      }

      if (templatesData) {
        setWorkoutTemplates(JSON.parse(templatesData));
      }

      if (activeData) {
        setActiveWorkout(JSON.parse(activeData));
      }
    } catch (error) {
      console.error("Error loading fitness data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const saveWorkoutHistory = async (history: Workout[]) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.WORKOUT_HISTORY, JSON.stringify(history));
      setWorkoutHistory(history);
    } catch (error) {
      console.error("Error saving workout history:", error);
    }
  };

  const saveActiveWorkout = async (workout: Workout | null) => {
    try {
      if (workout) {
        await AsyncStorage.setItem(STORAGE_KEYS.ACTIVE_WORKOUT, JSON.stringify(workout));
      } else {
        await AsyncStorage.removeItem(STORAGE_KEYS.ACTIVE_WORKOUT);
      }
      setActiveWorkout(workout);
    } catch (error) {
      console.error("Error saving active workout:", error);
    }
  };

  const createWorkout = (template: WorkoutTemplate): string => {
    const workout: Workout = {
      id: Date.now().toString(),
      name: template.name,
      date: new Date().toISOString(),
      duration: 0,
      completed: false,
      exercises: template.exercises.map((exercise, index) => ({
        id: `${Date.now()}_${index}`,
        name: exercise.name,
        restTime: exercise.restTime,
        sets: Array.from({ length: exercise.sets }, () => ({
          reps: exercise.reps,
          weight: exercise.weight,
          completed: false,
        })),
      })),
    };

    saveActiveWorkout(workout);
    return workout.id;
  };

  const updateActiveWorkout = (workout: Workout) => {
    saveActiveWorkout(workout);
  };

  const completeWorkout = (workout: Workout) => {
    const completedWorkout = { ...workout, completed: true };
    const updatedHistory = [...workoutHistory, completedWorkout];
    saveWorkoutHistory(updatedHistory);
    saveActiveWorkout(null);
  };

  const cancelWorkout = () => {
    saveActiveWorkout(null);
  };

  const getWeeklyStats = () => {
    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);

    const weeklyWorkouts = workoutHistory.filter(
      (workout) => new Date(workout.date) >= oneWeekAgo
    );

    return {
      workouts: weeklyWorkouts.length,
      totalMinutes: weeklyWorkouts.reduce((total, workout) => total + workout.duration, 0),
      exercises: weeklyWorkouts.reduce(
        (total, workout) => total + workout.exercises.length,
        0
      ),
    };
  };

  const getProgressStats = (period: "week" | "month" | "year") => {
    const now = new Date();
    let startDate = new Date();

    switch (period) {
      case "week":
        startDate.setDate(now.getDate() - 7);
        break;
      case "month":
        startDate.setMonth(now.getMonth() - 1);
        break;
      case "year":
        startDate.setFullYear(now.getFullYear() - 1);
        break;
    }

    const periodWorkouts = workoutHistory.filter(
      (workout) => new Date(workout.date) >= startDate
    );

    return {
      workoutsThisPeriod: periodWorkouts.length,
      totalExercises: periodWorkouts.reduce(
        (total, workout) => total + workout.exercises.length,
        0
      ),
      totalMinutes: periodWorkouts.reduce(
        (total, workout) => total + workout.duration,
        0
      ),
      personalRecords: 0, // TODO: Implement PR tracking
    };
  };

  const clearAllData = async () => {
    try {
      await Promise.all([
        AsyncStorage.removeItem(STORAGE_KEYS.WORKOUT_HISTORY),
        AsyncStorage.removeItem(STORAGE_KEYS.ACTIVE_WORKOUT),
      ]);
      setWorkoutHistory([]);
      setActiveWorkout(null);
    } catch (error) {
      console.error("Error clearing data:", error);
    }
  };

  return {
    workoutHistory,
    workoutTemplates,
    activeWorkout,
    isLoading,
    createWorkout,
    updateActiveWorkout,
    completeWorkout,
    cancelWorkout,
    getWeeklyStats,
    getProgressStats,
    clearAllData,
  };
});