<script setup lang="ts">
// The view and the date live in the address, so coming back from a request shows the same month or week.
import { getLocalTimeZone, parseDate, startOfMonth, today, type CalendarDate } from "@internationalized/date";
import { ChevronLeftIcon, ChevronRightIcon } from "@lucide/vue";
import { computed } from "vue";
import { useRoute, useRouter } from "vue-router";
import { getWeeks, type CalendarView } from "@/calendar";
import TeamCalendar from "@/components/TeamCalendar.vue";
import { Button } from "@/components/ui/button";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { formatDates, formatMonth } from "@/dates";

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
  return formatDates({ startDate: week[0]!, endDate: week[6]! });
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
  <h1 class="text-2xl font-semibold tracking-tight">Team calendar</h1>

  <div class="mt-4 flex flex-wrap items-center gap-x-4 gap-y-3">
    <div class="flex items-center gap-1">
      <Button variant="outline" size="icon" :aria-label="`Previous ${view}`" @click="move(-1)"><ChevronLeftIcon /></Button>
      <Button variant="outline" @click="show(view, today(getLocalTimeZone()))">Today</Button>
      <Button variant="outline" size="icon" :aria-label="`Next ${view}`" @click="move(1)"><ChevronRightIcon /></Button>
    </div>
    <h2 class="text-lg font-semibold" aria-live="polite">{{ title }}</h2>
    <ToggleGroup
      type="single"
      variant="outline"
      size="lg"
      class="bg-card sm:ml-auto"
      aria-label="View"
      :model-value="view"
      @update:model-value="changeView"
    >
      <ToggleGroupItem value="month" class="rounded-l-lg!">Month</ToggleGroupItem>
      <ToggleGroupItem value="week" class="rounded-r-lg!">Week</ToggleGroupItem>
    </ToggleGroup>
  </div>

  <div class="mt-5">
    <TeamCalendar
      :key="`${view} ${weeks[0]![0]}`"
      :weeks="weeks"
      :month="view === 'month' ? date.toString().slice(0, 7) : undefined"
    />
  </div>

  <ul class="mt-4 flex gap-6 text-sm text-muted-foreground" aria-label="Colors">
    <li class="flex items-center gap-2"><span class="h-4 w-7 rounded-sm bg-approved" /> Approved</li>
    <li class="flex items-center gap-2"><span class="h-4 w-7 rounded-sm bg-pending-stripes" /> Pending</li>
  </ul>
</template>
