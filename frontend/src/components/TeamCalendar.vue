<script setup lang="ts">
// Loads the team's vacations for the given weeks and draws them.
import { ref } from "vue";
import { api } from "@/api/client";
import CalendarWeek from "@/components/CalendarWeek.vue";
import LoadError from "@/components/LoadError.vue";
import VacationDialog from "@/components/VacationDialog.vue";
import type { TeamVacation } from "@/types";
import { useLoad } from "@/useLoad";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const props = defineProps<{ weeks: string[][]; month?: string }>();

const vacations = ref<TeamVacation[]>([]);
const selected = ref<TeamVacation>();

const { isLoading, errorMessage, reload } = useLoad(async () => {
  const from = props.weeks[0]![0];
  const to = props.weeks.at(-1)![6];
  const { data } = await api.get("/calendar", { params: { from, to } });
  vacations.value = data;
});

function getVacationsIn(week: string[]) {
  return vacations.value.filter(({ startDate, endDate }) => startDate <= week[6]! && endDate >= week[0]!);
}

function showDecision() {
  selected.value = undefined;
  reload();
}
</script>

<template>
  <LoadError v-if="errorMessage" :message="errorMessage" @retry="reload" />
  <template v-else>
    <div class="overflow-hidden rounded-xl border bg-card" :aria-busy="isLoading">
      <div class="grid grid-cols-7 border-b text-xs text-muted-foreground">
        <span v-for="weekday in WEEKDAYS" :key="weekday" class="px-3 py-2.5">{{ weekday }}</span>
      </div>
      <div class="divide-y transition-opacity" :class="{ 'opacity-50': isLoading }">
        <CalendarWeek
          v-for="week in weeks"
          :key="week[0]"
          :days="week"
          :vacations="getVacationsIn(week)"
          :month="month"
          @select="selected = $event"
        />
      </div>
    </div>
    <p v-if="!isLoading && vacations.length === 0" class="mt-4 text-center text-muted-foreground">
      The whole team is in. Nobody is away on these dates.
    </p>
  </template>

  <VacationDialog v-if="selected" :vacation="selected" @close="selected = undefined" @decided="showDecision" />
</template>
