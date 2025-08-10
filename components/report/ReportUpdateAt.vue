<template>
  <div class="text-gray-500 text-sm">
    {{ $t('report.update_time') }}：{{ formatDate(updatedAt) }}
  </div>
</template>

<script setup lang="ts">
import formatDate from "@/utils/format-date";

defineProps<{
  updatedAt: string;
}>();
</script>
