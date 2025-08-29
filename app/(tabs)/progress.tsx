import React, { useState } from "react";
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  Dimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Calendar, TrendingUp, Award, Target } from "lucide-react-native";
import { useFitness } from "@/hooks/fitness-store";

const { width } = Dimensions.get("window");

export default function ProgressScreen() {
  const [selectedPeriod, setSelectedPeriod] = useState("Week");
  const { workoutHistory, getProgressStats } = useFitness();
  
  const periods = ["Week", "Month", "Year"];
  const stats = getProgressStats(selectedPeriod.toLowerCase() as any);

  const achievements = [
    {
      icon: Award,
      title: "First Workout",
      description: "Completed your first workout",
      earned: workoutHistory.length > 0,
      color: "#FFD700",
    },
    {
      icon: Target,
      title: "Consistency",
      description: "Worked out 3 times this week",
      earned: stats.workoutsThisPeriod >= 3,
      color: "#FF6B35",
    },
    {
      icon: TrendingUp,
      title: "Progress",
      description: "Increased weight on an exercise",
      earned: stats.personalRecords > 0,
      color: "#4ECDC4",
    },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Progress</Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.periodSelector}>
          {periods.map((period) => (
            <TouchableOpacity
              key={period}
              style={[
                styles.periodButton,
                selectedPeriod === period && styles.periodButtonActive,
              ]}
              onPress={() => setSelectedPeriod(period)}
            >
              <Text
                style={[
                  styles.periodButtonText,
                  selectedPeriod === period && styles.periodButtonTextActive,
                ]}
              >
                {period}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.statsGrid}>
          <View style={styles.statCard}>
            <View style={styles.statHeader}>
              <Calendar color="#FF6B35" size={24} />
              <Text style={styles.statValue}>{stats.workoutsThisPeriod}</Text>
            </View>
            <Text style={styles.statLabel}>Workouts</Text>
            <Text style={styles.statSubtext}>This {selectedPeriod.toLowerCase()}</Text>
          </View>

          <View style={styles.statCard}>
            <View style={styles.statHeader}>
              <TrendingUp color="#4ECDC4" size={24} />
              <Text style={styles.statValue}>{stats.totalExercises}</Text>
            </View>
            <Text style={styles.statLabel}>Exercises</Text>
            <Text style={styles.statSubtext}>Completed</Text>
          </View>

          <View style={styles.statCard}>
            <View style={styles.statHeader}>
              <Target color="#45B7D1" size={24} />
              <Text style={styles.statValue}>{Math.round(stats.totalMinutes)}</Text>
            </View>
            <Text style={styles.statLabel}>Minutes</Text>
            <Text style={styles.statSubtext}>Training time</Text>
          </View>

          <View style={styles.statCard}>
            <View style={styles.statHeader}>
              <Award color="#FFD700" size={24} />
              <Text style={styles.statValue}>{stats.personalRecords}</Text>
            </View>
            <Text style={styles.statLabel}>PRs</Text>
            <Text style={styles.statSubtext}>Personal records</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Recent Workouts</Text>
          {workoutHistory.slice(-5).reverse().map((workout) => (
            <View key={workout.id} style={styles.workoutHistoryCard}>
              <View style={styles.workoutHistoryHeader}>
                <Text style={styles.workoutHistoryName}>{workout.name}</Text>
                <Text style={styles.workoutHistoryDate}>
                  {new Date(workout.date).toLocaleDateString()}
                </Text>
              </View>
              <View style={styles.workoutHistoryStats}>
                <Text style={styles.workoutHistoryStat}>
                  {workout.exercises.length} exercises
                </Text>
                <Text style={styles.workoutHistoryStat}>
                  {workout.duration}m
                </Text>
                <Text style={styles.workoutHistoryStat}>
                  {workout.exercises.reduce((total, ex) => total + ex.sets.length, 0)} sets
                </Text>
              </View>
            </View>
          ))}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Achievements</Text>
          {achievements.map((achievement, index) => (
            <View
              key={index}
              style={[
                styles.achievementCard,
                !achievement.earned && styles.achievementCardLocked,
              ]}
            >
              <View
                style={[
                  styles.achievementIcon,
                  { backgroundColor: `${achievement.color}15` },
                  !achievement.earned && styles.achievementIconLocked,
                ]}
              >
                <achievement.icon
                  color={achievement.earned ? achievement.color : "#C7C7CC"}
                  size={24}
                />
              </View>
              <View style={styles.achievementContent}>
                <Text
                  style={[
                    styles.achievementTitle,
                    !achievement.earned && styles.achievementTitleLocked,
                  ]}
                >
                  {achievement.title}
                </Text>
                <Text
                  style={[
                    styles.achievementDescription,
                    !achievement.earned && styles.achievementDescriptionLocked,
                  ]}
                >
                  {achievement.description}
                </Text>
              </View>
              {achievement.earned && (
                <View style={styles.achievementBadge}>
                  <Award color="#FFD700" size={16} />
                </View>
              )}
            </View>
          ))}
        </View>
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
    paddingBottom: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#1C1C1E",
  },
  periodSelector: {
    flexDirection: "row",
    marginHorizontal: 20,
    marginBottom: 24,
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  periodButton: {
    flex: 1,
    paddingVertical: 8,
    alignItems: "center",
    borderRadius: 8,
  },
  periodButtonActive: {
    backgroundColor: "#FF6B35",
  },
  periodButtonText: {
    fontSize: 14,
    fontWeight: "500",
    color: "#8E8E93",
  },
  periodButtonTextActive: {
    color: "#FFFFFF",
  },
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingHorizontal: 20,
    marginBottom: 32,
  },
  statCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 20,
    width: (width - 52) / 2,
    marginRight: 12,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  statValue: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#1C1C1E",
  },
  statLabel: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1C1C1E",
    marginBottom: 2,
  },
  statSubtext: {
    fontSize: 12,
    color: "#8E8E93",
  },
  section: {
    paddingHorizontal: 20,
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#1C1C1E",
    marginBottom: 16,
  },
  workoutHistoryCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  workoutHistoryHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  workoutHistoryName: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1C1C1E",
  },
  workoutHistoryDate: {
    fontSize: 14,
    color: "#8E8E93",
  },
  workoutHistoryStats: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  workoutHistoryStat: {
    fontSize: 14,
    color: "#8E8E93",
  },
  achievementCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    flexDirection: "row",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  achievementCardLocked: {
    opacity: 0.6,
  },
  achievementIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 16,
  },
  achievementIconLocked: {
    backgroundColor: "#F2F2F7",
  },
  achievementContent: {
    flex: 1,
  },
  achievementTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1C1C1E",
    marginBottom: 2,
  },
  achievementTitleLocked: {
    color: "#C7C7CC",
  },
  achievementDescription: {
    fontSize: 14,
    color: "#8E8E93",
  },
  achievementDescriptionLocked: {
    color: "#C7C7CC",
  },
  achievementBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#FFF8E1",
    justifyContent: "center",
    alignItems: "center",
  },
});