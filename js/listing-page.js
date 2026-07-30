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

  showContact(data);

  showLocation(data);

  loadRelated(data);

  setupSave(data.id);
}

function showContact(listing) {
  const el = document.getElementById("contactInfo");
  const parts = [];
  if (listing.contact_email) {
    parts.push(`<a href="mailto:${listing.contact_email}">${listing.contact_email}</a>`);
  }
  if (listing.phone) {
    parts.push(`<a href="tel:${listing.phone}">${listing.phone}</a>`);
  }
  el.innerHTML = parts.length ? parts.join("") : "<p class=\"text-muted\">No contact info provided.</p>";
}

function showLocation(listing) {
  const el = document.getElementById("map");
  if (listing.location) {
    const encoded = encodeURIComponent(listing.location);
    el.innerHTML = `
      <p>${listing.location}</p>
      <a href="https://www.google.com/maps/search/${encoded}" target="_blank" rel="noopener noreferrer" class="btn secondary">
        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
        Open in Maps
      </a>`;
  } else {
    el.innerHTML = "<p class=\"text-muted\">No location specified.</p>";
  }
}

async function loadRelated(listing) {
  const el = document.getElementById("relatedListings");
  const { data, error } = await supabase
    .from("listings")
    .select("*")
    .eq("category", listing.category)
    .eq("approved", true)
    .neq("id", listing.id)
    .order("created_at", { ascending: false })
    .limit(4);

  if (error || !data?.length) {
    el.innerHTML = "<p class=\"text-muted\">No related listings found.</p>";
    return;
  }

  el.innerHTML = data.map(related => `
    <a href="listing.html?id=${related.id}" class="listing-link">
      <article class="listing-card">
        <div class="happening-now-image">
          <img src="${related.image || 'assets/default-listing.webp'}" loading="lazy" decoding="async" alt="${related.title}">
        </div>
        <div class="listing-card-right">
          <div class="listing-card-tag">${related.category}</div>
          <h3 class="listing-card-title">${related.title}</h3>
          <p class="listing-card-location">${related.location || ""}</p>
        </div>
      </article>
    </a>
  `).join("");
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
