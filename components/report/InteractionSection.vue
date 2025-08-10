<template>
  <div class="space-y-4">
    <h3 class="text-xl font-bold">
      {{ $t('report.recent_posts.title', { count: crawledNum }) }}
    </h3>
    <ReportInfoGrid>
      <ReportInfoBlock
        :icon="Heart"
        :title="$t('report.recent_posts.total_likes')"
        :text="beLikedCount"
      />
      <ReportInfoBlock
        :icon="MessageCircle"
        :title="$t('report.recent_posts.total_comments')"
        :text="beRepliedCount"
      />
    </ReportInfoGrid>
  </div>
</template>

<script setup lang="ts">
import { Heart, MessageCircle } from "lucide-vue-next";

defineProps<{
  crawledNum: number;
  beLikedCount: number;
  beRepliedCount: number;
}>();
</script>
