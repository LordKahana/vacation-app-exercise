<script setup lang="ts">
// One row of the team calendar: seven days, with a bar for each vacation.
import { getLocalTimeZone, today } from "@internationalized/date";
import { formatDates } from "@/dates";
import type { TeamVacation } from "@/types";

const props = defineProps<{
  days: string[];
  vacations: TeamVacation[];
  /** Days outside this month are faded, for example "2027-01". The week view leaves it out. */
  month?: string;
}>();
defineEmits<{ select: [vacation: TeamVacation] }>();

const todayDate = today(getLocalTimeZone()).toString();

/** The columns a vacation covers in this week. It may have started before the week, or go on after it. */
function getColumns({ startDate, endDate }: TeamVacation) {
  const covered = props.days.filter((day) => startDate <= day && day <= endDate);
  return `${props.days.indexOf(covered[0]!) + 1} / span ${covered.length}`;
}
</script>

<template>
  <div class="relative">
    <!-- The seven boxes behind the bars. The last two, Friday and Saturday, are the weekend. -->
    <div aria-hidden="true" class="absolute inset-0 grid grid-cols-7 divide-x">
      <div v-for="(day, index) in days" :key="day" :class="{ 'bg-background': index >= 5 }" />
    </div>

    <!-- "dense" makes the browser put each bar in the first row where its days are still free. -->
    <div class="relative grid grid-flow-row-dense auto-rows-min grid-cols-7 gap-y-1 pb-3" :class="month ? 'min-h-32' : 'min-h-80'">
      <p v-for="(day, index) in days" :key="day" class="p-1.5 pb-1 text-sm tabular-nums" :style="{ gridRow: 1, gridColumn: index + 1 }">
        <time
          :datetime="day"
          :aria-current="day === todayDate ? 'date' : undefined"
          class="grid size-7 place-content-center rounded-full"
          :class="{
            'bg-primary font-medium text-primary-foreground': day === todayDate,
            'text-muted-foreground/70': month && !day.startsWith(month) && day !== todayDate,
          }"
        >
          {{ Number(day.slice(8)) }}
        </time>
      </p>

      <button
        v-for="vacation in vacations"
        :key="vacation.id"
        type="button"
        class="mx-0.5 min-w-0 cursor-pointer rounded-md px-1.5 py-1 text-left text-xs font-medium outline-none transition-[filter] hover:brightness-[0.94] focus-visible:ring-3 focus-visible:ring-ring sm:mx-1 sm:px-2.5 sm:text-sm"
        :class="[
          vacation.status === 'approved'
            ? 'bg-approved text-approved-foreground'
            : 'bg-pending-stripes text-pending-foreground',
          // A square edge shows that the vacation goes on in another week.
          { 'ml-0! rounded-l-none': vacation.startDate < days[0]!, 'mr-0! rounded-r-none': vacation.endDate > days[6]! },
        ]"
        :style="{ gridColumn: getColumns(vacation) }"
        :aria-label="`${vacation.user.name}, ${formatDates(vacation)}, ${vacation.status}`"
        @click="$emit('select', vacation)"
      >
        <span class="block truncate">{{ vacation.user.name }}</span>
        <span v-if="!month" class="block truncate font-normal">{{ formatDates(vacation) }}</span>
      </button>
    </div>
  </div>
</template>
