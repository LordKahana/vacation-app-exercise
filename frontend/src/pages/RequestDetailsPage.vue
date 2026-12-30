<script setup lang="ts">
import { CalendarPlusIcon, ChevronLeftIcon } from "@lucide/vue";
import { computed } from "vue";
import { useRouter } from "vue-router";
import CancelRequestButton from "@/components/CancelRequestButton.vue";
import DecisionButtons from "@/components/DecisionButtons.vue";
import LoadError from "@/components/LoadError.vue";
import RequestCost from "@/components/RequestCost.vue";
import RequestTimeline from "@/components/RequestTimeline.vue";
import StatusBadge from "@/components/StatusBadge.vue";
import TeamOverlap from "@/components/TeamOverlap.vue";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { countDays, formatDate, formatDatesTitle } from "@/dates";
import { downloadIcsFile } from "@/icsFile";
import { store } from "@/store";
import { useLoad } from "@/useLoad";

const props = defineProps<{ id: string }>();

const request = computed(() => store.state.requests.opened!);
const { isLoading, errorMessage, reload } = useLoad(() => store.dispatch("requests/open", Number(props.id)));

const user = store.state.auth.user!;
const isMine = computed(() => request.value.userId === user.id);
const canChange = computed(() => request.value.status === "pending" && isMine.value);
const canDecide = computed(() => request.value.status === "pending" && user.role === "validator");

// Back to the calendar's month or the list's filters, when the user came from there.
// Otherwise to "/", which leads to the right list for each role.
const lastPage = String(useRouter().options.history.state.back);
const cameFromCalendar = lastPage.startsWith("/calendar");
const previousPage = cameFromCalendar || lastPage.startsWith("/requests?") ? lastPage : "/";
</script>

<template>
  <RouterLink
    :to="previousPage"
    class="-ml-1 inline-flex items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-foreground"
  >
    <ChevronLeftIcon class="size-4" />
    {{ cameFromCalendar ? "Back to the calendar" : "Back to the list" }}
  </RouterLink>

  <LoadError v-if="errorMessage" class="mt-6" :message="errorMessage" @retry="reload" />
  <Skeleton v-else-if="isLoading" class="mt-6 h-72" />

  <div v-else class="mt-6 grid items-start gap-x-16 gap-y-12 lg:grid-cols-[1fr_18rem]">
    <article>
      <h1>{{ formatDatesTitle(request) }}</h1>
      <div class="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2">
        <StatusBadge :status="request.status" />
        <p class="text-muted-foreground">{{ countDays(request.workingDays) }} of vacation for {{ request.user.name }}</p>
      </div>

      <dl class="mt-8 divide-y border-y [&>div]:grid [&>div]:gap-1 [&>div]:py-3.5 [&>div]:sm:grid-cols-[9rem_1fr]">
        <div>
          <dt class="text-muted-foreground">First day</dt>
          <dd>{{ formatDate(request.startDate) }}</dd>
        </div>
        <div>
          <dt class="text-muted-foreground">Last day</dt>
          <dd>{{ formatDate(request.endDate) }}</dd>
        </div>
        <div>
          <dt class="text-muted-foreground">Reason</dt>
          <dd class="min-w-0 break-words whitespace-pre-line">{{ request.reason || "None given" }}</dd>
        </div>
        <div v-if="request.rejectionComment">
          <dt class="text-destructive">Why it was rejected</dt>
          <dd class="min-w-0 break-words whitespace-pre-line">{{ request.rejectionComment }}</dd>
        </div>
      </dl>

      <div v-if="canChange" class="mt-6 flex gap-2">
        <Button variant="outline" as-child>
          <RouterLink :to="`/requests/${request.id}/edit`">Edit</RouterLink>
        </Button>
        <CancelRequestButton :request-id="request.id" />
      </div>

      <Button v-if="isMine && request.status === 'approved'" class="mt-6" variant="outline" @click="downloadIcsFile(request)">
        <CalendarPlusIcon data-icon="inline-start" />
        Add to my calendar
      </Button>

      <section v-if="canDecide" class="mt-8 flex flex-col gap-5 rounded-xl border bg-card p-6">
        <TeamOverlap :start-date="request.startDate" :end-date="request.endDate" :requester-id="request.userId" />
        <RequestCost :request-id="request.id" :requester-name="request.user.name" />
        <DecisionButtons :request-id="request.id" @decided="reload" />
      </section>
    </article>

    <section>
      <h2 class="mb-5">History</h2>
      <RequestTimeline :events="request.events" />
    </section>
  </div>
</template>
