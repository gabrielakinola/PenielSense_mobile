import { useEffect } from "react";
import { ActivityIndicator, Text, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Pill } from "lucide-react-native";
import { useThemeColors } from "@/src/hooks/use-theme-colors";
import { typography } from "@/src/theme/typography";

/**
 * Resident medication uses the single medication-round workflow. Keeping one
 * signing surface ensures stock reconciliation, controlled-drug witnessing and
 * duplicate-slot protection cannot drift between routes.
 */
export default function ResidentMedicationRedirect() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const colors = useThemeColors();

  useEffect(() => {
    if (!id) return;
    router.replace({
      pathname: "/(tabs)/medications",
      params: { residentId: id },
    });
  }, [id, router]);

  return (
    <View
      style={{
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        gap: 12,
        backgroundColor: colors.background,
        padding: 24,
      }}
    >
      <Pill size={28} color={colors.primary} />
      <ActivityIndicator color={colors.primary} />
      <Text style={{ ...typography.body, color: colors.secondary }}>
        Opening the resident medication round…
      </Text>
    </View>
  );
}
