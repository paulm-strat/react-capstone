import React from "react";
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  Dimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Play, Clock, Target, TrendingUp } from "lucide-react-native";
import { router } from "expo-router";
import { useFitness } from "@/hooks/fitness-store";

const { width } = Dimensions.get("window");

export default function HomeScreen() {
  const { workoutHistory, getWeeklyStats } = useFitness();
  const weeklyStats = getWeeklyStats();
  const lastWorkout = workoutHistory[workoutHistory.length - 1];

  const quickStats = [
    {
      icon: Target,
      label: "This Week",
      value: `${weeklyStats.workouts}`,
      subtitle: "workouts",
      color: "#FF6B35",
    },
    {
      icon: Clock,
      label: "Total Time",
      value: `${Math.round(weeklyStats.totalMinutes)}m`,
      subtitle: "minutes",
      color: "#4ECDC4",
    },
    {
      icon: TrendingUp,
      label: "Exercises",
      value: `${weeklyStats.exercises}`,
      subtitle: "completed",
      color: "#45B7D1",
    },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.greeting}>Good morning!</Text>
          <Text style={styles.subtitle}>Ready to crush your workout?</Text>
        </View>

        <TouchableOpacity
          style={styles.startWorkoutCard}
          onPress={() => router.push("/workouts")}
          activeOpacity={0.8}
        >
          <LinearGradient
            colors={["#FF6B35", "#F7931E"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.gradientCard}
          >
            <View style={styles.startWorkoutContent}>
              <View>
                <Text style={styles.startWorkoutTitle}>Start Workout</Text>
                <Text style={styles.startWorkoutSubtitle}>
                  Choose from your routines or create new
                </Text>
              </View>
              <View style={styles.playButton}>
                <Play color="#FFFFFF" size={24} fill="#FFFFFF" />
              </View>
            </View>
          </LinearGradient>
        </TouchableOpacity>

        <View style={styles.statsSection}>
          <Text style={styles.sectionTitle}>This Week</Text>
          <View style={styles.statsGrid}>
            {quickStats.map((stat, index) => (
              <View key={index} style={styles.statCard}>
                <View style={[styles.statIcon, { backgroundColor: `${stat.color}15` }]}>
                  <stat.icon color={stat.color} size={20} />
                </View>
                <Text style={styles.statValue}>{stat.value}</Text>
                <Text style={styles.statLabel}>{stat.subtitle}</Text>
              </View>
            ))}
          </View>
        </View>

        {lastWorkout && (
          <View style={styles.lastWorkoutSection}>
            <Text style={styles.sectionTitle}>Last Workout</Text>
            <View style={styles.lastWorkoutCard}>
              <View style={styles.lastWorkoutHeader}>
                <Text style={styles.lastWorkoutName}>{lastWorkout.name}</Text>
                <Text style={styles.lastWorkoutDate}>
                  {new Date(lastWorkout.date).toLocaleDateString()}
                </Text>
              </View>
              <View style={styles.lastWorkoutStats}>
                <View style={styles.lastWorkoutStat}>
                  <Text style={styles.lastWorkoutStatValue}>
                    {lastWorkout.exercises.length}
                  </Text>
                  <Text style={styles.lastWorkoutStatLabel}>exercises</Text>
                </View>
                <View style={styles.lastWorkoutStat}>
                  <Text style={styles.lastWorkoutStatValue}>
                    {lastWorkout.duration}m
                  </Text>
                  <Text style={styles.lastWorkoutStatLabel}>duration</Text>
                </View>
                <View style={styles.lastWorkoutStat}>
                  <Text style={styles.lastWorkoutStatValue}>
                    {lastWorkout.exercises.reduce(
                      (total, ex) => total + ex.sets.length,
                      0
                    )}
                  </Text>
                  <Text style={styles.lastWorkoutStatLabel}>sets</Text>
                </View>
              </View>
            </View>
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
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 24,
  },
  greeting: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#1C1C1E",
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
    color: "#8E8E93",
  },
  startWorkoutCard: {
    marginHorizontal: 20,
    marginBottom: 32,
    borderRadius: 16,
    overflow: "hidden",
  },
  gradientCard: {
    padding: 24,
  },
  startWorkoutContent: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  startWorkoutTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#FFFFFF",
    marginBottom: 4,
  },
  startWorkoutSubtitle: {
    fontSize: 14,
    color: "#FFFFFF",
    opacity: 0.9,
  },
  playButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    justifyContent: "center",
    alignItems: "center",
  },
  statsSection: {
    paddingHorizontal: 20,
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#1C1C1E",
    marginBottom: 16,
  },
  statsGrid: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  statCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 16,
    alignItems: "center",
    width: (width - 60) / 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 8,
  },
  statValue: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#1C1C1E",
    marginBottom: 2,
  },
  statLabel: {
    fontSize: 12,
    color: "#8E8E93",
    textAlign: "center",
  },
  lastWorkoutSection: {
    paddingHorizontal: 20,
    marginBottom: 32,
  },
  lastWorkoutCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  lastWorkoutHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  lastWorkoutName: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1C1C1E",
  },
  lastWorkoutDate: {
    fontSize: 14,
    color: "#8E8E93",
  },
  lastWorkoutStats: {
    flexDirection: "row",
    justifyContent: "space-around",
  },
  lastWorkoutStat: {
    alignItems: "center",
  },
  lastWorkoutStatValue: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#FF6B35",
    marginBottom: 2,
  },
  lastWorkoutStatLabel: {
    fontSize: 12,
    color: "#8E8E93",
  },
});