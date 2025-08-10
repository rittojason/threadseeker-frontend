<template>
  <a
    :href="post.post_url ?? 'https://www.threads.net'"
    class="masonry-item bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow duration-300 ring-1 ring-gray-100"
    target="_blank"
  >
    <div class="p-4 space-y-2">
      <div class="flex items-center gap-2">
        <Badge
          variant="outline"
          :class="post.type === 'supply' ? 'bg-green-300 border-green-300' : 'bg-gray-200 border-gray-200'"
          size="sm"
        >
          {{ displayType(post.type) }}
        </Badge>
      </div>

      <h3 class="font-semibold text-lg mb-2 line-clamp-2">
        {{ post.content }}
      </h3>

      <p class="text-gray-600 text-xs mb-3">
        {{ displayContent }}
      </p>
      <Separator />
      <div class="flex flex-col items-start gap-2 text-sm">
        <div class="flex items-center gap-2">
          <img
            :src="post.author_avatar_url ?? ''"
            :alt="post.author_username ?? ''"
            class="w-6 h-6 rounded-full"
            loading="lazy"
          >
          <span class="text-gray-500">{{ post.author_username }}</span>
        </div>
        <div
          v-if="post.type === 'demand' || post.type === 'supply'"
          class="flex flex-col gap-1"
        >
          <span
            v-if="post.price"
            class="text-primary-600 font-medium"
          >
            {{ `$${post.price}` }}
          </span>
          <span
            v-if="post.type === 'supply' && post.transaction_method"
            class="text-gray-500 text-xs"
          >
            交易方式：{{ post.transaction_method }}
          </span>
        </div>
      </div>
    </div>
  </a>
</template>

<script setup lang="ts">
import type EventPost from "@/types/event-post";

interface Props {
  post: EventPost;
}

const props = defineProps<Props>();

function displayType(type: string | null) {
  switch (type) {
    case "supply":
      return "售票";
    case "demand":
      return "求票";
    case "swap":
      return "換票";
    case "other":
      return "討論";
    default:
      return "Unknown";
  }
}

const displayContent = computed(() => {
  if (props.post.type !== "other") {
    return props.post.ticket_details;
  }
  return props.post.content;
});
</script>

<style scoped>
.masonry-item {
  break-inside: avoid;
  margin-bottom: 1rem;
  display: inline-block;
  width: 100%;
}
</style>
