<script setup lang="ts">
const MAX_TRY_LIMIT = 40;

const route = useRoute();
const router = useRouter();
const virtualProgress = ref(0);
const estimatedSecondsLeft = ref(80);
const { t } = useI18n();
const user = useSupabaseUser();
const localePath = useLocalePath();

const { taskId } = route.params as { taskId: string };
const { $api } = useNuxtApp();
const hasError = ref(false);
const triedCount = ref(0);

if (!user || !taskId) {
  await router.push(localePath("/"));
}

useHead({
  title: () => hasError.value === false ? t("check.title") : t("check.error_message"),
  meta: [
    {
      name: "robots",
      content: "noindex,nofollow"
    }
  ]
});

const fetchTaskStatus = async () => {
  try {
    triedCount.value += 1;

    const response = await $api.threads.task.status(taskId);

    if (response.has_error) {
      hasError.value = true;
    }

    if (response.url) {
      virtualProgress.value = 100;
      estimatedSecondsLeft.value = 0;
      await nextTick();
      await navigateTo(localePath(response.url), {
        replace: true
      });
    }
  }
  catch (err) {
    console.error("Error fetching task status:", err);
  }
};

let intervalId: NodeJS.Timeout;
let progressIntervalId: NodeJS.Timeout;

onMounted(() => {
  // Fetch task status every 1 second
  intervalId = setInterval(fetchTaskStatus, 2000);

  // Set to 5 immediately
  virtualProgress.value = 5;

  // Update progress bar every 4 seconds
  progressIntervalId = setInterval(() => {
    // Update virtual progress
    if (virtualProgress.value < 95) {
      const progressIncrement = Math.floor(Math.random() * 3) + 1;
      virtualProgress.value += progressIncrement;
    }

    // Update estimated time left
    if (estimatedSecondsLeft.value > 0) {
      const timeDecrement = Math.floor(Math.random() * 2) + 1;
      estimatedSecondsLeft.value = Math.max(0, estimatedSecondsLeft.value - timeDecrement);
    }
  }, 2000);
});

watch(hasError, () => {
  if (intervalId && hasError.value) {
    clearIntervals([intervalId, progressIntervalId]);
  }
});

watch(triedCount, () => {
  if (triedCount.value >= MAX_TRY_LIMIT) {
    clearIntervals([intervalId, progressIntervalId]);
    hasError.value = true;
  }
});

onUnmounted(() => {
  if (intervalId) {
    clearInterval(intervalId);
  }
  if (progressIntervalId) {
    clearInterval(progressIntervalId);
  }
});

function clearIntervals(intervalIds: NodeJS.Timeout[]) {
  intervalIds.forEach((id) => {
    clearInterval(id);
  });
}
</script>

<template>
  <div class="flex size-full flex-col items-center justify-center">
    <div class="container flex size-full max-w-2xl flex-col justify-center items-center space-y-8">
      <div
        v-if="hasError === false"
        class="flex flex-col space-y-20 items-center"
      >
        <h3 class="text-2xl font-medium text-center">
          {{ $t('check.title1') }}
          <br>
          {{ $t('check.title2') }}
        </h3>
        <CircularProgressBar :progress="virtualProgress" />
        <p class="text-base text-gray-400">
          {{ $t('check.estimated_time', { seconds: estimatedSecondsLeft }) }}
        </p>
      </div>
      <div
        v-else
        class="flex flex-col space-y-4 items-center"
      >
        <h3 class="text-2xl font-medium text-center">
          Oops!
        </h3>
        <p class="text-base">
          {{ $t('check.error_message') }}
        </p>
        <Button
          size="sm"
          @click="navigateTo(localePath('/'))"
        >
          {{ $t('check.back_to_home') }}
        </Button>
      </div>
    </div>
  </div>
</template>
