<script setup lang="ts">
// The calendar for choosing the first and last day of a vacation.
// Outside this file dates are "YYYY-MM-DD" text. The calendar has its own date objects, so they are converted here.
import { getLocalTimeZone, parseDate, today, type DateValue } from "@internationalized/date";
import { useMediaQuery } from "@vueuse/core";
import type { DateRange } from "reka-ui";
import { computed } from "vue";
import { RangeCalendar } from "@/components/ui/range-calendar";
import type { VacationDates } from "@/types";

const props = defineProps<{ takenDates: VacationDates[] }>();
const startDate = defineModel<string>("startDate", { required: true });
const endDate = defineModel<string>("endDate", { required: true });

const hasRoomForTwoMonths = useMediaQuery("(min-width: 640px)");

const range = computed<DateRange>({
  get: () => ({ start: toCalendarDate(startDate.value), end: toCalendarDate(endDate.value) }),
  set: ({ start, end }) => {
    startDate.value = start?.toString() ?? "";
    endDate.value = end?.toString() ?? "";
  },
});

function toCalendarDate(date: string) {
  return date ? parseDate(date) : undefined;
}

function isTaken(day: DateValue) {
  const date = day.toString();
  return props.takenDates.some((taken) => taken.startDate <= date && date <= taken.endDate);
}
</script>

<template>
  <RangeCalendar
    v-model="range"
    :min-value="today(getLocalTimeZone())"
    :is-date-unavailable="isTaken"
    :number-of-months="hasRoomForTwoMonths ? 2 : 1"
    :week-starts-on="1"
    locale="en"
    class="w-fit"
  />
</template>
