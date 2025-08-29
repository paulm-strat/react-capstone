import React, { useState } from "react";
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  TextInput,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Search, Plus, Clock, Target } from "lucide-react-native";
import { router } from "expo-router";
import { useFitness } from "@/hooks/fitness-store";
import { EXERCISE_CATEGORIES } from "@/constants/exercises";

export default function WorkoutsScreen() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const { workoutTemplates, createWorkout } = useFitness();

  const categories = ["All", ...Object.keys(EXERCISE_CATEGORIES)];

  const filteredTemplates = workoutTemplates.filter((template) => {
    const matchesSearch = template.name
      .toLowerCase()
      .includes(searchQuery.toLowerCase());
    const matchesCategory =
      selectedCategory === "All" || template.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const handleStartWorkout = (template: any) => {
    const workoutId = createWorkout(template);
    router.push(`/active-workout?id=${workoutId}`);
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Workouts</Text>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => router.push("/create-workout")}
        >
          <Plus color="#FFFFFF" size={20} />
        </TouchableOpacity>
      </View>

      <View style={styles.searchContainer}>
        <View style={styles.searchBar}>
          <Search color="#8E8E93" size={20} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search workouts..."
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholderTextColor="#8E8E93"
          />
        </View>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.categoriesContainer}
        contentContainerStyle={styles.categoriesContent}
      >
        {categories.map((category) => (
          <TouchableOpacity
            key={category}
            style={[
              styles.categoryChip,
              selectedCategory === category && styles.categoryChipActive,
            ]}
            onPress={() => setSelectedCategory(category)}
          >
            <Text
              style={[
                styles.categoryChipText,
                selectedCategory === category && styles.categoryChipTextActive,
              ]}
            >
              {category}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <ScrollView style={styles.workoutsList} showsVerticalScrollIndicator={false}>
        {filteredTemplates.map((template) => (
          <TouchableOpacity
            key={template.id}
            style={styles.workoutCard}
            onPress={() => handleStartWorkout(template)}
            activeOpacity={0.7}
          >
            <View style={styles.workoutCardHeader}>
              <Text style={styles.workoutName}>{template.name}</Text>
              <View style={styles.workoutBadge}>
                <Text style={styles.workoutBadgeText}>{template.category}</Text>
              </View>
            </View>
            
            <View style={styles.workoutStats}>
              <View style={styles.workoutStat}>
                <Target color="#8E8E93" size={16} />
                <Text style={styles.workoutStatText}>
                  {template.exercises.length} exercises
                </Text>
              </View>
              <View style={styles.workoutStat}>
                <Clock color="#8E8E93" size={16} />
                <Text style={styles.workoutStatText}>
                  ~{template.estimatedDuration}m
                </Text>
              </View>
            </View>

            <View style={styles.exercisesList}>
              {template.exercises.slice(0, 3).map((exercise, index) => (
                <Text key={index} style={styles.exerciseItem}>
                  • {exercise.name}
                </Text>
              ))}
              {template.exercises.length > 3 && (
                <Text style={styles.moreExercises}>
                  +{template.exercises.length - 3} more
                </Text>
              )}
            </View>
          </TouchableOpacity>
        ))}

        {filteredTemplates.length === 0 && (
          <View style={styles.emptyState}>
            <Text style={styles.emptyStateTitle}>No workouts found</Text>
            <Text style={styles.emptyStateText}>
              Create your first workout template to get started
            </Text>
            <TouchableOpacity
              style={styles.createButton}
              onPress={() => router.push("/create-workout")}
            >
              <Plus color="#FFFFFF" size={20} />
              <Text style={styles.createButtonText}>Create Workout</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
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
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#1C1C1E",
  },
  addButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#FF6B35",
    justifyContent: "center",
    alignItems: "center",
  },
  searchContainer: {
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  searchInput: {
    flex: 1,
    marginLeft: 12,
    fontSize: 16,
    color: "#1C1C1E",
  },
  categoriesContainer: {
    marginBottom: 20,
  },
  categoriesContent: {
    paddingHorizontal: 20,
    paddingRight: 40,
  },
  categoryChip: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginRight: 12,
    borderWidth: 1,
    borderColor: "#E5E5EA",
  },
  categoryChipActive: {
    backgroundColor: "#FF6B35",
    borderColor: "#FF6B35",
  },
  categoryChipText: {
    fontSize: 14,
    fontWeight: "500",
    color: "#8E8E93",
  },
  categoryChipTextActive: {
    color: "#FFFFFF",
  },
  workoutsList: {
    flex: 1,
    paddingHorizontal: 20,
  },
  workoutCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  workoutCardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  workoutName: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#1C1C1E",
    flex: 1,
  },
  workoutBadge: {
    backgroundColor: "#F2F2F7",
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  workoutBadgeText: {
    fontSize: 12,
    fontWeight: "500",
    color: "#8E8E93",
  },
  workoutStats: {
    flexDirection: "row",
    marginBottom: 16,
  },
  workoutStat: {
    flexDirection: "row",
    alignItems: "center",
    marginRight: 20,
  },
  workoutStatText: {
    fontSize: 14,
    color: "#8E8E93",
    marginLeft: 6,
  },
  exercisesList: {
    marginTop: 8,
  },
  exerciseItem: {
    fontSize: 14,
    color: "#1C1C1E",
    marginBottom: 4,
  },
  moreExercises: {
    fontSize: 14,
    color: "#8E8E93",
    fontStyle: "italic",
  },
  emptyState: {
    alignItems: "center",
    paddingTop: 60,
  },
  emptyStateTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#1C1C1E",
    marginBottom: 8,
  },
  emptyStateText: {
    fontSize: 16,
    color: "#8E8E93",
    textAlign: "center",
    marginBottom: 24,
  },
  createButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FF6B35",
    borderRadius: 12,
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  createButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#FFFFFF",
    marginLeft: 8,
  },
});