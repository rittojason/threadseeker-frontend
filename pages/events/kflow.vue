<template>
  <div class="container mx-auto px-4 pb-8 max-w-4xl">
    <ClientOnly>
      <!-- Move the title and alert below the tabs -->
      <div class="mt-6 mb-6 space-y-2">
        <h1 class="text-2xl font-bold mb-4 w-full text-center">
          K-Flow Threads 門票討論串
        </h1>
        <Alert
          class="max-w-2xl mx-auto mb-4"
        >
          <AlertTitle class="font-medium">
            注意事項 ‼️
          </AlertTitle>
          <AlertDescription class="text-xs">
            此為 Threadseeker 自動蒐集到的 K-Flow 演唱會門票討論串，並非官方售票網站。請留意交易安全，謹慎交易並防範詐騙。本平台不提供任何交易服務，亦不承擔任何交易責任。
          </AlertDescription>
        </Alert>
      </div>

      <!-- Search Bar with loading indicator -->
      <div class="mb-6 relative max-w-sm mx-auto">
        <Input
          v-model="searchInput"
          class="w-full border-none bg-[#00000008] rounded-full placeholder:text-gray-400"
          placeholder="搜尋關鍵字、票種、發文者"
        />
        <span
          v-show="searchInput.length === 0"
          class="absolute end-2 inset-y-0 flex items-center justify-center px-2"
        >
          <Search class="size-5 text-gray-400" />
        </span>
      </div>

      <div
        class="size-full flex gap-2 items-center mb-10 max-md:max-w-sm justify-start md:justify-center max-md:flex-wrap"
      >
        <div
          v-for="tab in tabs"
          :key="tab.value"
        >
          <Button
            :variant="tabValue === tab.value ? 'default' : 'outline'"
            size="sm"
            class="w-full flex items-center px-3 rounded-full"
            @click="handleTabChange(tab.value)"
          >
            <component
              :is="tab.icon"
              class="size-4 mr-2"
            />
            {{ tab.label }}
            <span
              v-if="displayCounts"
              class="text-xs ml-1"
            >
              {{ displayCounts[tab.value] }}
            </span>
          </Button>
        </div>
      </div>

      <div>
        <Waterfall
          v-if="hasPosts"
          :list="posts"
          :gap="16"
          :animation-cancel="true"
          :breakpoints="{
            1200: {
              rowPerView: 4
            },
            800: {
              rowPerView: 3
            },
            500: {
              rowPerView: 2
            }
          }"
          row-key="id"
        >
          <template #item="{ item }">
            <EventPostCard
              :key="item.id"
              :post="item"
            />
          </template>
        </Waterfall>
      </div>

      <div
        v-if="!isLoading && !hasPosts"
        class="text-center text-sm text-gray-500 py-8"
      >
        找不到任何結果
      </div>

      <!-- Loading indicator and observer target -->
      <div
        v-if="hasMore && hasPosts"
        ref="observerTarget"
        class="flex justify-center items-center py-8"
      >
        <div class="animate-spin rounded-full size-4 border-b-2 border-primary" />
      </div>

      <!-- No more posts message -->
      <div
        v-else-if="!isLoading && hasPosts"
        class="text-center text-sm text-gray-500 py-8"
      >
        你已經滑到地球核心了
      </div>

      <!-- Add scroll to top button -->
      <Button
        v-show="showScrollButton"
        class="fixed bottom-[72px] right-4 rounded-full p-2 shadow-md"
        size="icon"
        variant="outline"
        @click="scrollToTop"
      >
        <ChevronUpIcon class="h-4 w-4" />
      </Button>
    </ClientOnly>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch } from "vue";
import { ChevronUpIcon } from "@radix-icons/vue";
import { LayoutGridIcon, TagIcon, SearchIcon, ArrowDownUpIcon, MessageCircleIcon, Search } from "lucide-vue-next";
import { useDebounceFn } from "@vueuse/core";
import { Waterfall } from "vue-waterfall-plugin-next";
import type EventPost from "@/types/event-post";
import { TabValue } from "@/types/tabs";
import "vue-waterfall-plugin-next/dist/style.css";

definePageMeta({
  ssr: false
});

const { $api } = useNuxtApp();

useHead({
  title: "Threads 上的 KFlow 演唱會門票討論串 - 售票/求票/換票/討論 Threadseeker.app",
  meta: [
    { name: "description", content: "KFlow 演唱會門票交易平台，提供安全可靠的售票、求票、換票和討論服務。在這裡可以找到或出售 KFlow 演唱會門票。" },
    { name: "robots", content: "noindex, nofollow" }
  ]
});

const posts = ref<EventPost[]>([]);
const hasPosts = computed(() => posts.value.length > 0);
const searchInput = ref(""); // User input (immediate)
const searchTerms = ref(""); // Debounced value used for API calls
const isSearching = ref(false);
const cursor = ref("");
const hasMore = ref(false);
const isLoading = ref(false);
const observerTarget = ref<HTMLElement | null>(null);
const route = useRoute();

const userTabQuery = route.query.tab as TabValue;
const tabValue = ref<TabValue>(userTabQuery ?? TabValue.All);

const tabs = [
  { value: TabValue.All, label: "全部", icon: LayoutGridIcon },
  { value: TabValue.Supply, label: "售票", icon: TagIcon },
  { value: TabValue.Demand, label: "求票", icon: SearchIcon },
  { value: TabValue.Swap, label: "換票", icon: ArrowDownUpIcon },
  { value: TabValue.Others, label: "討論", icon: MessageCircleIcon }
];

function handleTabChange(value: TabValue) {
  tabValue.value = value;
  useRouter().push({ query: { tab: value } });
}

// Debounce the search input
const debouncedSearch = useDebounceFn((value: string) => {
  isSearching.value = false;
  searchTerms.value = value;
}, 500);

// Watch for search input changes
watch(searchInput, (newValue) => {
  isSearching.value = true;
  debouncedSearch(newValue);
});

async function fetchPosts() {
  isLoading.value = true;
  try {
    const options: {
      limit: number;
      type?: TabValue;
      search?: string;
    } = {
      limit: 10,
      type: tabValue.value
    };

    // Only add search param if it has a non-empty value
    if (searchTerms.value?.trim()) {
      options.search = searchTerms.value;
    }

    const data = await $api.threads.event.search("kflow", options);

    posts.value = data.data.posts;
    cursor.value = data.data.cursor ?? "";
    hasMore.value = data.data.has_more;
  }
  catch (error) {
    console.error("Error fetching posts:", error);
  }
  finally {
    isLoading.value = false;
  }
}

async function fetchMorePosts() {
  if (isLoading.value || !hasMore.value) return;

  isLoading.value = true;
  try {
    const options: {
      cursor: string;
      limit: number;
      type?: TabValue;
      search?: string;
    } = {
      cursor: cursor.value,
      limit: 10,
      type: tabValue.value
    };

    // Only add search param if it has a non-empty value
    if (searchTerms.value?.trim()) {
      options.search = searchTerms.value;
    }

    const data = await $api.threads.event.search("kflow", options);

    posts.value = [...posts.value, ...data.data.posts];
    cursor.value = data.data.cursor ?? "";
    hasMore.value = data.data.has_more;
  }
  catch (error) {
    console.error("Error fetching more posts:", error);
  }
  finally {
    isLoading.value = false;
  }
}

// Intersection Observer setup
let observer: IntersectionObserver | null = null;

function setupIntersectionObserver() {
  if (!import.meta.client) return;

  if (observer) {
    observer.disconnect();
  }

  observer = new IntersectionObserver(
    (entries) => {
      if (entries[0].isIntersecting && hasMore.value && !isLoading.value) {
        fetchMorePosts();
      }
    },
    { threshold: 0.1 }
  );

  if (observerTarget.value) {
    observer.observe(observerTarget.value);
  }
}

// Watch for changes to the observer target ref
watch(observerTarget, (newVal) => {
  if (newVal && import.meta.client) {
    setTimeout(() => {
      setupIntersectionObserver();
    }, 1000);
  }
});

// Watch for tab changes and search terms changes
watch([tabValue, searchTerms], async ([newTab, newSearch], [prevTab, prevSearch]) => {
  if (newTab !== prevTab || newSearch !== prevSearch) {
    // Reset pagination and data
    cursor.value = "";
    hasMore.value = false;
    posts.value = [];
    scrollToTop();
    await fetchPosts();
  }
});

// Add scroll to top functionality
const showScrollButton = ref(false);

const checkScroll = () => {
  if (import.meta.client) {
    showScrollButton.value = window.scrollY > 500;
  }
};

const scrollToTop = () => {
  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });
};

onMounted(() => {
  window.addEventListener("scroll", checkScroll);
  setTimeout(() => {
    setupIntersectionObserver();
  }, 1000);
});

onUnmounted(() => {
  window.removeEventListener("scroll", checkScroll);
  if (observer) {
    observer.disconnect();
  }
});

const { data, error } = await useAsyncData("events-data", async () => {
  const [postsResult, countsResult] = await Promise.all([
    fetchPosts(),
    $api.threads.event.getCounts("kflow")
  ]);

  return {
    posts: postsResult,
    counts: countsResult
  };
}, {
  server: false
});

const displayCounts = computed(() => {
  if (!data.value) return null;
  const countsData = data.value.counts.data.counts;
  return {
    [TabValue.All]: countsData.total,
    [TabValue.Supply]: countsData.supply,
    [TabValue.Demand]: countsData.demand,
    [TabValue.Swap]: countsData.swap,
    [TabValue.Others]: countsData.other
  };
});

if (error.value) {
  console.error(error.value);
}
</script>

<style scoped>
/* Update sticky tabs styles */
.sticky-tabs {
  position: sticky;
  top: 50px; /* Height of the header */
  z-index: 40;
  margin: 0 -1rem -1rem -1rem; /* Removed top margin */
  padding: 0 1rem;
}

/* 瀑布流布局CSS */
.masonry-container {
  column-count: 2;
  column-gap: 1rem;
  width: 100%;
}

@media (min-width: 768px) {
  .masonry-container {
    column-count: 3;
  }
}

@media (min-width: 1024px) {
  .masonry-container {
    column-count: 4;
  }
}

.masonry-item {
  break-inside: avoid;
  margin-bottom: 1rem;
  display: inline-block;
  width: 100%;
}

/* 为了增加视觉差异，可以随机设置不同的图片高度 */
.masonry-item:nth-child(odd) .relative {
  padding-bottom: 100%; /* 1:1 比例 */
}

.masonry-item:nth-child(even) .relative {
  padding-bottom: 75%; /* 4:3 比例 */
}

.masonry-item:nth-child(3n) .relative {
  padding-bottom: 120%; /* 更高的比例 */
}
</style>
