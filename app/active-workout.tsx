import React, { useState, useEffect } from "react";
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  Alert,
  TextInput,
  Modal,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router, useLocalSearchParams } from "expo-router";
import {
  X,
  Play,
  Pause,
  Check,
  Plus,
  Minus,
  Clock,
  Target,
} from "lucide-react-native";
import { useFitness } from "@/hooks/fitness-store";
import { LinearGradient } from "expo-linear-gradient";

export default function ActiveWorkoutScreen() {
  const { id } = useLocalSearchParams();
  const { activeWorkout, updateActiveWorkout, completeWorkout, cancelWorkout } = useFitness();
  
  const [currentExerciseIndex, setCurrentExerciseIndex] = useState(0);
  const [currentSetIndex, setCurrentSetIndex] = useState(0);
  const [restTimer, setRestTimer] = useState(0);
  const [isResting, setIsResting] = useState(false);
  const [workoutStartTime] = useState(Date.now());
  const [showSetModal, setShowSetModal] = useState(false);
  const [tempReps, setTempReps] = useState("");
  const [tempWeight, setTempWeight] = useState("");

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isResting && restTimer > 0) {
      interval = setInterval(() => {
        setRestTimer((prev) => {
          if (prev <= 1) {
            setIsResting(false);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isResting, restTimer]);

  if (!activeWorkout) {
    router.back();
    return null;
  }

  const currentExercise = activeWorkout.exercises[currentExerciseIndex];
  const currentSet = currentExercise?.sets[currentSetIndex];
  const completedSets = currentExercise?.sets.filter(set => set.completed).length || 0;
  const totalSets = currentExercise?.sets.length || 0;

  const handleCompleteSet = () => {
    if (!activeWorkout || !currentExercise || !currentSet) return;

    const updatedWorkout = { ...activeWorkout };
    updatedWorkout.exercises[currentExerciseIndex].sets[currentSetIndex].completed = true;
    
    updateActiveWorkout(updatedWorkout);

    if (currentSetIndex < totalSets - 1) {
      setCurrentSetIndex(currentSetIndex + 1);
      if (currentExercise.restTime > 0) {
        setRestTimer(currentExercise.restTime);
        setIsResting(true);
      }
    } else if (currentExerciseIndex < activeWorkout.exercises.length - 1) {
      setCurrentExerciseIndex(currentExerciseIndex + 1);
      setCurrentSetIndex(0);
    }
  };

  const handleEditSet = () => {
    if (!currentSet) return;
    setTempReps(currentSet.reps.toString());
    setTempWeight(currentSet.weight.toString());
    setShowSetModal(true);
  };

  const handleSaveSet = () => {
    if (!activeWorkout || !currentExercise) return;

    const updatedWorkout = { ...activeWorkout };
    updatedWorkout.exercises[currentExerciseIndex].sets[currentSetIndex] = {
      ...currentSet,
      reps: parseInt(tempReps) || 0,
      weight: parseFloat(tempWeight) || 0,
    };
    
    updateActiveWorkout(updatedWorkout);
    setShowSetModal(false);
  };

  const handleFinishWorkout = () => {
    const duration = Math.round((Date.now() - workoutStartTime) / 60000);
    const finalWorkout = {
      ...activeWorkout,
      duration,
      completed: true,
    };
    
    completeWorkout(finalWorkout);
    router.back();
  };

  const handleCancelWorkout = () => {
    Alert.alert(
      "Cancel Workout",
      "Are you sure you want to cancel this workout? Your progress will be lost.",
      [
        { text: "Continue", style: "cancel" },
        {
          text: "Cancel Workout",
          style: "destructive",
          onPress: () => {
            cancelWorkout();
            router.back();
          },
        },
      ]
    );
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const isWorkoutComplete = activeWorkout.exercises.every(exercise =>
    exercise.sets.every(set => set.completed)
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={handleCancelWorkout} style={styles.headerButton}>
          <X color="#FF3B30" size={24} />
        </TouchableOpacity>
        <Text style={styles.workoutTitle}>{activeWorkout.name}</Text>
        <View style={styles.headerButton} />
      </View>

      {isResting && (
        <View style={styles.restTimer}>
          <LinearGradient
            colors={["#4ECDC4", "#44A08D"]}
            style={styles.restTimerGradient}
          >
            <Clock color="#FFFFFF" size={20} />
            <Text style={styles.restTimerText}>Rest: {formatTime(restTimer)}</Text>
          </LinearGradient>
        </View>
      )}

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.progressSection}>
          <Text style={styles.progressTitle}>
            Exercise {currentExerciseIndex + 1} of {activeWorkout.exercises.length}
          </Text>
          <View style={styles.progressBar}>
            <View
              style={[
                styles.progressFill,
                {
                  width: `${((currentExerciseIndex + (completedSets / totalSets)) / activeWorkout.exercises.length) * 100}%`,
                },
              ]}
            />
          </View>
        </View>

        <View style={styles.exerciseCard}>
          <Text style={styles.exerciseName}>{currentExercise?.name}</Text>
          <Text style={styles.setInfo}>
            Set {currentSetIndex + 1} of {totalSets}
          </Text>

          <View style={styles.setDetails}>
            <View style={styles.setDetailItem}>
              <Target color="#FF6B35" size={20} />
              <Text style={styles.setDetailLabel}>Reps</Text>
              <Text style={styles.setDetailValue}>{currentSet?.reps}</Text>
            </View>
            <View style={styles.setDetailItem}>
              <Text style={styles.weightIcon}>⚖️</Text>
              <Text style={styles.setDetailLabel}>Weight</Text>
              <Text style={styles.setDetailValue}>{currentSet?.weight} lbs</Text>
            </View>
          </View>

          <View style={styles.actionButtons}>
            <TouchableOpacity
              style={styles.editButton}
              onPress={handleEditSet}
            >
              <Text style={styles.editButtonText}>Edit Set</Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={[
                styles.completeButton,
                currentSet?.completed && styles.completedButton,
              ]}
              onPress={handleCompleteSet}
              disabled={currentSet?.completed}
            >
              <Check color="#FFFFFF" size={20} />
              <Text style={styles.completeButtonText}>
                {currentSet?.completed ? "Completed" : "Complete Set"}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.exercisesList}>
          <Text style={styles.exercisesListTitle}>All Exercises</Text>
          {activeWorkout.exercises.map((exercise, index) => (
            <TouchableOpacity
              key={exercise.id}
              style={[
                styles.exerciseListItem,
                index === currentExerciseIndex && styles.exerciseListItemActive,
              ]}
              onPress={() => {
                setCurrentExerciseIndex(index);
                setCurrentSetIndex(0);
              }}
            >
              <Text
                style={[
                  styles.exerciseListName,
                  index === currentExerciseIndex && styles.exerciseListNameActive,
                ]}
              >
                {exercise.name}
              </Text>
              <Text style={styles.exerciseListProgress}>
                {exercise.sets.filter(set => set.completed).length}/{exercise.sets.length}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>

      {isWorkoutComplete && (
        <View style={styles.finishSection}>
          <TouchableOpacity
            style={styles.finishButton}
            onPress={handleFinishWorkout}
          >
            <LinearGradient
              colors={["#4ECDC4", "#44A08D"]}
              style={styles.finishButtonGradient}
            >
              <Check color="#FFFFFF" size={20} />
              <Text style={styles.finishButtonText}>Finish Workout</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      )}

      <Modal
        visible={showSetModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowSetModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Edit Set</Text>
            
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Reps</Text>
              <TextInput
                style={styles.input}
                value={tempReps}
                onChangeText={setTempReps}
                keyboardType="numeric"
                placeholder="0"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Weight (lbs)</Text>
              <TextInput
                style={styles.input}
                value={tempWeight}
                onChangeText={setTempWeight}
                keyboardType="numeric"
                placeholder="0"
              />
            </View>

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={styles.modalCancelButton}
                onPress={() => setShowSetModal(false)}
              >
                <Text style={styles.modalCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.modalSaveButton}
                onPress={handleSaveSet}
              >
                <Text style={styles.modalSaveText}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8F9FA",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: "#FFFFFF",
    borderBottomWidth: 1,
    borderBottomColor: "#E5E5EA",
  },
  headerButton: {
    width: 40,
    height: 40,
    justifyContent: "center",
    alignItems: "center",
  },
  workoutTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#1C1C1E",
  },
  restTimer: {
    margin: 20,
    borderRadius: 12,
    overflow: "hidden",
  },
  restTimerGradient: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
  },
  restTimerText: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#FFFFFF",
    marginLeft: 8,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  progressSection: {
    marginBottom: 24,
  },
  progressTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1C1C1E",
    marginBottom: 8,
  },
  progressBar: {
    height: 8,
    backgroundColor: "#E5E5EA",
    borderRadius: 4,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    backgroundColor: "#FF6B35",
    borderRadius: 4,
  },
  exerciseCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 24,
    marginBottom: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  exerciseName: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#1C1C1E",
    marginBottom: 8,
  },
  setInfo: {
    fontSize: 16,
    color: "#8E8E93",
    marginBottom: 24,
  },
  setDetails: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginBottom: 32,
  },
  setDetailItem: {
    alignItems: "center",
  },
  setDetailLabel: {
    fontSize: 14,
    color: "#8E8E93",
    marginTop: 8,
    marginBottom: 4,
  },
  setDetailValue: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#1C1C1E",
  },
  weightIcon: {
    fontSize: 20,
  },
  actionButtons: {
    flexDirection: "row",
    gap: 12,
  },
  editButton: {
    flex: 1,
    backgroundColor: "#F2F2F7",
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: "center",
  },
  editButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1C1C1E",
  },
  completeButton: {
    flex: 2,
    backgroundColor: "#FF6B35",
    borderRadius: 12,
    paddingVertical: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  completedButton: {
    backgroundColor: "#4ECDC4",
  },
  completeButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#FFFFFF",
    marginLeft: 8,
  },
  exercisesList: {
    marginBottom: 100,
  },
  exercisesListTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#1C1C1E",
    marginBottom: 16,
  },
  exerciseListItem: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 16,
    marginBottom: 8,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  exerciseListItemActive: {
    backgroundColor: "#FFF5F0",
    borderWidth: 2,
    borderColor: "#FF6B35",
  },
  exerciseListName: {
    fontSize: 16,
    fontWeight: "500",
    color: "#1C1C1E",
  },
  exerciseListNameActive: {
    color: "#FF6B35",
    fontWeight: "600",
  },
  exerciseListProgress: {
    fontSize: 14,
    color: "#8E8E93",
  },
  finishSection: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    padding: 20,
    backgroundColor: "#FFFFFF",
    borderTopWidth: 1,
    borderTopColor: "#E5E5EA",
  },
  finishButton: {
    borderRadius: 12,
    overflow: "hidden",
  },
  finishButtonGradient: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
  },
  finishButtonText: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#FFFFFF",
    marginLeft: 8,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContent: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 24,
    margin: 20,
    minWidth: 300,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#1C1C1E",
    marginBottom: 24,
    textAlign: "center",
  },
  inputGroup: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1C1C1E",
    marginBottom: 8,
  },
  input: {
    backgroundColor: "#F2F2F7",
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: "#1C1C1E",
  },
  modalButtons: {
    flexDirection: "row",
    gap: 12,
  },
  modalCancelButton: {
    flex: 1,
    backgroundColor: "#F2F2F7",
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: "center",
  },
  modalCancelText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1C1C1E",
  },
  modalSaveButton: {
    flex: 1,
    backgroundColor: "#FF6B35",
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: "center",
  },
  modalSaveText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#FFFFFF",
  },
});