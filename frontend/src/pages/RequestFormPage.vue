<script setup lang="ts">
import { computed, ref } from "vue";
import { useRouter } from "vue-router";
import { toast } from "vue-sonner";
import { getErrorMessage } from "@/api/client";
import BalancePreview from "@/components/BalancePreview.vue";
import LoadError from "@/components/LoadError.vue";
import TeamOverlap from "@/components/TeamOverlap.vue";
import VacationDatePicker from "@/components/VacationDatePicker.vue";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { formatDate } from "@/dates";
import { store } from "@/store";
import { useLoad } from "@/useLoad";

// With an id this page edits that request, without one it creates a new request.
const props = defineProps<{ id?: string }>();
const editedRequestId = props.id ? Number(props.id) : undefined;
const previousPage = editedRequestId ? `/requests/${editedRequestId}` : "/requests/mine";

const router = useRouter();

const startDate = ref("");
const endDate = ref("");
const reason = ref("");
const isSaving = ref(false);
const saveError = ref("");

const { isLoading, errorMessage, reload } = useLoad(async () => {
  await store.dispatch("requests/loadMine");
  if (!editedRequestId) return;

  await store.dispatch("requests/open", editedRequestId);
  const request = store.state.requests.opened!;
  startDate.value = request.startDate;
  endDate.value = request.endDate;
  reason.value = request.reason ?? "";
});

const hasDates = computed(() => startDate.value !== "" && endDate.value !== "");

const takenDates = computed(() =>
  store.state.requests.mine.filter(
    ({ id, status }) => id !== editedRequestId && (status === "pending" || status === "approved"),
  ),
);

async function save() {
  isSaving.value = true;
  saveError.value = "";
  const form = { startDate: startDate.value, endDate: endDate.value, reason: reason.value };
  try {
    if (editedRequestId) await store.dispatch("requests/edit", { id: editedRequestId, ...form });
    else await store.dispatch("requests/create", form);
    if (editedRequestId) toast.success("Changes saved");
    else toast.success("Request sent", { description: "We'll let you know as soon as it's decided." });
    await router.push(previousPage);
  } catch (error) {
    saveError.value = getErrorMessage(error);
  } finally {
    isSaving.value = false;
  }
}
</script>

<template>
  <h1>{{ editedRequestId ? "Edit request" : "Request vacation" }}</h1>
  <p class="mt-1.5 text-muted-foreground">Pick your first day, then your last. For a single day, pick it twice.</p>

  <LoadError v-if="errorMessage" class="mt-10" :message="errorMessage" @retry="reload" />
  <Skeleton v-else-if="isLoading" class="mt-10 h-96" />

  <form v-else class="mt-10 grid items-start gap-10 lg:grid-cols-[auto_1fr] lg:gap-12" @submit.prevent="save">
    <section class="w-fit rounded-xl border bg-card p-4 sm:p-6">
      <VacationDatePicker class="mx-auto" v-model:start-date="startDate" v-model:end-date="endDate" :taken-dates="takenDates" />
      <p v-if="takenDates.length > 0" class="mt-4 text-sm text-muted-foreground">
        Crossed-out days are already in one of your requests.
      </p>
    </section>

    <section class="flex flex-col gap-7">
      <dl class="grid grid-cols-2 gap-4 border-b pb-6" aria-live="polite">
        <div>
          <dt class="text-sm text-muted-foreground">First day</dt>
          <dd class="mt-1 font-medium">{{ startDate ? formatDate(startDate) : "Not picked yet" }}</dd>
        </div>
        <div>
          <dt class="text-sm text-muted-foreground">Last day</dt>
          <dd class="mt-1 font-medium">{{ endDate ? formatDate(endDate) : "Not picked yet" }}</dd>
        </div>
      </dl>

      <!-- The key makes Vue start these two from scratch when the dates change, so they load again. -->
      <template v-if="hasDates">
        <BalancePreview
          :key="`${startDate} ${endDate}`"
          :start-date="startDate"
          :end-date="endDate"
          :edited-request-id="editedRequestId"
        />
        <TeamOverlap
          :key="`${startDate} ${endDate}`"
          :start-date="startDate"
          :end-date="endDate"
          :requester-id="store.state.auth.user!.id"
        />
      </template>

      <Field>
        <FieldLabel for="reason">Reason (optional)</FieldLabel>
        <Textarea id="reason" v-model="reason" maxlength="500" placeholder="A trip, family time, or just some rest" />
      </Field>

      <Alert v-if="saveError" variant="destructive">
        <AlertDescription>{{ saveError }}</AlertDescription>
      </Alert>

      <div class="flex gap-2">
        <Button type="submit" size="lg" :disabled="!hasDates || isSaving">
          <Spinner v-if="isSaving" data-icon="inline-start" />
          {{ editedRequestId ? "Save changes" : "Send request" }}
        </Button>
        <Button variant="ghost" size="lg" as-child>
          <RouterLink :to="previousPage">Go back</RouterLink>
        </Button>
      </div>
    </section>
  </form>
</template>
