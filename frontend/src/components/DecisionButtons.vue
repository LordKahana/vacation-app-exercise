<script setup lang="ts">
// Approve or reject a pending request. The parent reloads its data when "decided" is sent.
import { ref } from "vue";
import { toast } from "vue-sonner";
import { getErrorMessage } from "@/api/client";
import RejectRequestButton from "@/components/RejectRequestButton.vue";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { store } from "@/store";

const props = defineProps<{ requestId: number }>();
const emit = defineEmits<{ decided: [] }>();

const isApproving = ref(false);

async function approve() {
  isApproving.value = true;
  try {
    await store.dispatch("requests/approve", props.requestId);
    toast.success("Request approved");
  } catch (error) {
    toast.error(getErrorMessage(error));
  }
  isApproving.value = false;
  // Also after an error: someone else may have decided already, and then the screen is out of date.
  emit("decided");
}
</script>

<template>
  <div class="flex gap-3">
    <Button :disabled="isApproving" @click="approve">
      <Spinner v-if="isApproving" data-icon="inline-start" />
      Approve
    </Button>
    <RejectRequestButton :request-id="requestId" @rejected="emit('decided')" />
  </div>
</template>
