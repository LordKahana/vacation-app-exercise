import { ref } from "vue";
import { getErrorMessage } from "@/api/client";

/** Runs a loading function right away, and tells the screen whether it's still busy or has failed. */
export function useLoad(load: () => Promise<unknown>) {
  const isLoading = ref(true);
  const errorMessage = ref("");

  async function reload() {
    isLoading.value = true;
    errorMessage.value = "";
    try {
      await load();
    } catch (error) {
      errorMessage.value = getErrorMessage(error);
    } finally {
      isLoading.value = false;
    }
  }

  reload();
  return { isLoading, errorMessage, reload };
}
