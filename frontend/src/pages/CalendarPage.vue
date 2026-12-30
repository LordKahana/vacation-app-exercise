<script setup lang="ts">
// The view and the date live in the address, so coming back from a request shows the same month or week.
import { getLocalTimeZone, parseDate, startOfMonth, today, type CalendarDate } from "@internationalized/date";
import { ChevronLeftIcon, ChevronRightIcon } from "@lucide/vue";
import { computed } from "vue";
import { useRoute, useRouter } from "vue-router";
import { getWeeks, type CalendarView } from "@/calendar";
import StatusBadge from "@/components/StatusBadge.vue";
import TeamCalendar from "@/components/TeamCalendar.vue";
import { Button } from "@/components/ui/button";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { formatDatesTitle, formatMonth } from "@/dates";

const route = useRoute();
const router = useRouter();

const view = computed<CalendarView>(() => (route.query.view === "week" ? "week" : "month"));
// The calendar shows the month or the week around this date.
const date = computed(() => {
  try {
    return parseDate(String(route.query.date));
  } catch {
    // There is no date in the address, or it isn't a real one.
    return today(getLocalTimeZone());
  }
});

const weeks = computed(() => getWeeks(view.value, date.value));
const title = computed(() => {
  if (view.value === "month") return formatMonth(date.value.toString());
  const week = weeks.value[0]!;
  return formatDatesTitle({ startDate: week[0]!, endDate: week[6]! });
});

function show(newView: CalendarView, newDate: CalendarDate) {
  router.push({ query: { view: newView, date: newDate.toString() } });
}

function move(step: 1 | -1) {
  const isMonth = view.value === "month";
  show(view.value, isMonth ? startOfMonth(date.value).add({ months: step }) : date.value.add({ weeks: step }));
}

function changeView(newView: unknown) {
  // Clicking the view that is already on sends nothing. Then it stays on.
  if (newView) show(newView as CalendarView, date.value);
}
</script>

<template>
  <div class="flex flex-wrap items-center justify-between gap-x-6 gap-y-4">
    <h1 aria-live="polite">{{ title }}</h1>

    <div class="flex items-center gap-1">
      <Button variant="ghost" size="icon" :aria-label="`Previous ${view}`" @click="move(-1)"><ChevronLeftIcon /></Button>
      <Button variant="ghost" @click="show(view, today(getLocalTimeZone()))">Today</Button>
      <Button variant="ghost" size="icon" :aria-label="`Next ${view}`" @click="move(1)"><ChevronRightIcon /></Button>
      <ToggleGroup
        type="single"
        size="sm"
        :spacing="0.5"
        class="ml-3 bg-muted p-1"
        aria-label="View"
        :model-value="view"
        @update:model-value="changeView"
      >
        <ToggleGroupItem value="month">Month</ToggleGroupItem>
        <ToggleGroupItem value="week">Week</ToggleGroupItem>
      </ToggleGroup>
    </div>
  </div>

  <div class="mt-8">
    <TeamCalendar
      :key="`${view} ${weeks[0]![0]}`"
      :weeks="weeks"
      :month="view === 'month' ? date.toString().slice(0, 7) : undefined"
    />
  </div>

  <ul class="mt-4 flex gap-6 text-muted-foreground" aria-label="Colors">
    <li><StatusBadge status="approved" /></li>
    <li><StatusBadge status="pending" /></li>
  </ul>
</template>
