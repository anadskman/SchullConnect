import { supabase } from "./supabase.js";

const params = new URLSearchParams(window.location.search);

const id = params.get("id");
if(!id){

window.location.href="my-listings.html";

return;

}

const form = document.getElementById("editForm");
const deleteButton = document.getElementById("deleteButton");

const titleInput = document.getElementById("title");
const descriptionInput = document.getElementById("description");
const categoryInput = document.getElementById("category");
const locationInput = document.getElementById("location");
const dateInput = document.getElementById("date");
const emailInput = document.getElementById("email");
const phoneInput = document.getElementById("phone");
const featuredInput = document.getElementById("featured");

let currentUser;
let isAdmin = false;

async function checkAccess() {
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    window.location.href = "profile.html";
    return;
  }

  currentUser = user;

  const { data } = await supabase
    .from("profiles")
    .select("is_admin")
    .eq("id", user.id)
    .single();

  isAdmin = data?.is_admin === true;

  loadListing();
}

async function loadListing() {
  const { data, error } = await supabase

    .from("listings")

    .select("*")

    .eq("id", id)

    .single();

  if (error) {
    console.error(error);
    alert("Listing not found");
    return;
  }

  // security check

  if (data.user_id !== currentUser.id && !isAdmin) {
    window.location.href = "index.html";
    return;
  }

  titleInput.value = data.title || "";

  descriptionInput.value = data.description || "";

  categoryInput.value = data.category || "";

  locationInput.value = data.location || "";

  dateInput.value = data.date || "";

  emailInput.value = data.contact_email || "";

  phoneInput.value = data.phone || "";

  // only admins can edit featured

  if (isAdmin) {
    featuredInput.parentElement.hidden = false;
    featuredInput.checked = data.featured;
  } else {
    featuredInput.parentElement.hidden = true;
  }
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const updateData = {
    title: titleInput.value,

    description: descriptionInput.value,

    category: categoryInput.value,

    location: locationInput.value,

    date: dateInput.value,

    contact_email: emailInput.value,

    phone: phoneInput.value,
  };

  if (isAdmin) {
    updateData.featured = featuredInput.checked;
  }

  const { error } = await supabase

    .from("listings")

    .update(updateData)

    .eq("id", id);

  if (error) {
    console.error(error);

    alert("Failed saving");

    return;
  }

  alert("Listing updated");

  window.location.href = `listing.html?id=${id}`;
});

deleteButton.onclick = async () => {
  const confirmDelete = confirm("Delete this listing permanently?");

  if (!confirmDelete) return;

  const { error } = await supabase

    .from("listings");

  if (error) {
    console.error(error);

    alert("Failed deleting");

    return;
  }

  alert("Listing deleted");

  window.location.href = "my-listings.html";
};

checkAccess();
