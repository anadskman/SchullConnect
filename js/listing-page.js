import { supabase } from "./supabase.js";
import { toggleSave, isSaved } from "./save.js";

const params = new URLSearchParams(window.location.search);

const id = params.get("id");
if(!id){

    window.location.href="discover.html";

}

const saveButton = document.getElementById("saveButton");

let saved = false;

async function loadListing() {
  const { data, error } = await supabase

    .from("listings")

    .select("*")

    .eq("id", id)

    .single();

  if(error){

  console.error(error);
    
  document.querySelector("main").innerHTML=`
    
  <h1>Listing not found</h1>
    
  <p>This listing may have been removed.</p>
    
  `;
    
  return;
    
  }
  showOwnerActions(data);

  document.title = `${data.title} | SchullConnect`;

  document.getElementById("title").textContent = data.title;

  document.getElementById("description").textContent = data.description;

  document.getElementById("category").textContent = data.category;

  document.getElementById("location").textContent = data.location || "";

  document.getElementById("image").src =
    data.image || "assets/default-listing.webp";

  setupSave(data.id);
}

async function setupSave(listingId) {
  saved = await isSaved(listingId);

  updateSaveButton();

  saveButton.onclick = async () => {
    saved = await toggleSave(listingId);

    updateSaveButton();
  };
}

function updateSaveButton() {
  if (saved) {
    saveButton.classList.add("saved");

    saveButton.innerHTML = `

        <svg viewBox="0 0 24 24">

        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>

        </svg>

        Saved

        `;
  } else {
    saveButton.classList.remove("saved");

    saveButton.innerHTML = `

        <svg viewBox="0 0 24 24">

        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>

        </svg>

        Save

        `;
  }
}

async function showOwnerActions(listing) {
  const ownerActions = document.getElementById("ownerActions");

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return;
  }

  if (user.id !== listing.user_id) {
    return;
  }

  ownerActions.innerHTML = `

        <h2>Manage Listing</h2>


        <div class="listing-actions">

            <a 
            href="edit-listing.html?id=${listing.id}"
            class="btn primary">

                Edit Listing

            </a>


            <button 
            id="deleteListing"
            class="btn delete">

                Delete Listing

            </button>


        </div>

    `;

  document.getElementById("deleteListing").onclick = async () => {
    const confirmDelete = confirm("Delete this listing?");

    if (!confirmDelete) return;

    const { error } = await supabase

      .from("listings")

      .delete()

      .eq("id", listing.id);

    if (error) {
      console.error(error);

      alert("Failed deleting listing");

      return;
    }

    window.location.href = "discover.html";
  };

  console.log("Current user:", user.id);
  console.log("Listing owner:", listing.user_id);
}

loadListing();
