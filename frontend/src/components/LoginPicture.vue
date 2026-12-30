<script setup lang="ts">
// A picture of a wall planner showing the current month. The names are made up.
const WEEKS = 5;
const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const vacations = [
  { name: "Emma", week: 1, weekday: 3, days: 3, status: "approved" },
  { name: "Noah", week: 2, weekday: 1, days: 5, status: "approved" },
  { name: "Olivia", week: 3, weekday: 2, days: 2, status: "pending" },
  { name: "Liam", week: 4, weekday: 4, days: 4, status: "approved" },
  { name: "Emma", week: 5, weekday: 1, days: 3, status: "pending" },
];

const today = new Date();
const monthName = today.toLocaleDateString("en", { month: "long", year: "numeric" });

const firstOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
const daysBeforeFirst = (firstOfMonth.getDay() + 6) % 7; // getDay() starts on Sunday, the planner on Monday
const days = Array.from(
  { length: WEEKS * 7 },
  (_, index) => new Date(today.getFullYear(), today.getMonth(), 1 - daysBeforeFirst + index),
);
</script>

<template>
  <div aria-hidden="true" class="items-center overflow-hidden bg-primary pl-16">
    <!-- Wider than its column, so it runs off the right edge like a planner on a wall. -->
    <div class="w-[56rem] shrink-0 rounded-2xl bg-card p-8 shadow-2xl">
      <p class="text-2xl font-semibold tracking-tight">{{ monthName }}</p>

      <div class="mt-6 grid grid-cols-7 text-sm text-muted-foreground">
        <span v-for="weekday in WEEKDAYS" :key="weekday" class="px-3 pb-2">{{ weekday }}</span>
      </div>

      <div class="grid auto-rows-[6.5rem] grid-cols-7 border-t border-l">
        <span
          v-for="(day, index) in days"
          :key="index"
          class="border-r border-b px-3 py-2 text-sm tabular-nums"
          :class="{ 'text-muted-foreground/50': day.getMonth() !== today.getMonth() }"
          :style="{ gridRow: Math.floor(index / 7) + 1, gridColumn: (index % 7) + 1 }"
        >
          {{ day.getDate() }}
        </span>
        <span
          v-for="vacation in vacations"
          :key="vacation.week"
          class="mx-1.5 mb-3 self-end rounded-md px-3 py-1.5 text-sm font-medium"
          :class="
            vacation.status === 'approved'
              ? 'bg-approved text-approved-foreground'
              : 'bg-pending-stripes text-pending-foreground'
          "
          :style="{ gridRow: vacation.week, gridColumn: `${vacation.weekday} / span ${vacation.days}` }"
        >
          {{ vacation.name }}
        </span>
      </div>
    </div>
  </div>
</template>
