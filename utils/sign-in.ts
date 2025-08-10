export default async function () {
  if (import.meta.server) return;
  const supabase = useSupabaseClient();
  const localePath = useLocalePath();

  const url = window.location.origin;

  const { error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: `${url}${localePath("/confirm")}`
    }
  });
  if (error) console.log(error);
}
