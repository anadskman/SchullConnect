import { supabase } from "./supabase.js";

export async function isSaved(listingId) {
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return false;

  const { data, error } = await supabase

    .from("saved_listings")

    .select("id")

    .eq("user_id", user.id)

    .eq("listing_id", listingId)

    .maybeSingle();

  if (error) {
    console.error(error);

    return false;
  }

  return !!data;
}

export async function toggleSave(listingId) {
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    alert("Please sign in to save listings.");

    return false;
  }

  const saved = await isSaved(listingId);

  if (saved) {
    const { error } = await supabase

      .from("saved_listings")

      .delete()

      .eq("user_id", user.id)

      .eq("listing_id", listingId);

    if (error) {
      console.error(error);

      return true;
    }

    return false;
  }

  const { error } = await supabase

    .from("saved_listings")

    .insert({
      user_id: user.id,

      listing_id: listingId,
    });

  if (error) {
    console.error(error);

    return false;
  }

  return true;
}
