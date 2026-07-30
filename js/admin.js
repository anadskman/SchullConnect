import { supabase } from "./supabase.js";

let listings = [];

let currentStatus = "pending";
let searchTerm = "";
let category = "";

const container = document.getElementById("adminListings");

const searchInput = document.getElementById("searchInput");
const categoryFilter = document.getElementById("categoryFilter");

const pendingCount = document.getElementById("pendingCount");
const approvedCount = document.getElementById("approvedCount");
const featuredCount = document.getElementById("featuredCount");

// -----------------------
// CHECK ADMIN
// -----------------------

async function checkAdmin() {
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    window.location.href = "profile.html";
    return;
  }

  const { data, error } = await supabase

    .from("profiles")

    .select("is_admin")

    .eq("id", user.id)

    .single();

  if (error || !data?.is_admin) {
    alert("Access denied");

    window.location.href = "index.html";

    return;
  }

  loadListings();
}

// -----------------------
// LOAD
// -----------------------

async function loadListings() {
  const { data, error } = await supabase

    .from("listings")

    .select("*")

    .order("created_at", {
      ascending: false,
    });

  if (error) {
    console.error(error);

    container.innerHTML = "<p>Failed loading listings.</p>";

    return;
  }

  listings = data;

  updateStats();

  renderListings();
}

// -----------------------
// STATS
// -----------------------

function updateStats() {
  pendingCount.textContent = listings.filter(
    (x) => x.status === "pending",
  ).length;

  approvedCount.textContent = listings.filter(
    (x) => x.status === "approved",
  ).length;

  featuredCount.textContent = listings.filter((x) => x.featured).length;
}

// -----------------------
// FILTER
// -----------------------

function getFilteredListings() {
  return listings.filter((listing) => {
    let matchesStatus = true;

    if (currentStatus !== "all") {
      matchesStatus = listing.status === currentStatus;
    }

    let matchesSearch = listing.title
      .toLowerCase()
      .includes(searchTerm.toLowerCase());

    let matchesCategory = category === "" || listing.category === category;

    return matchesStatus && matchesSearch && matchesCategory;
  });
}
// -----------------------
// DISPLAY
// -----------------------

function renderListings() {
  const filtered = getFilteredListings();

  if (filtered.length === 0) {
    container.innerHTML = `
        <div class="loading">
            No listings found.
        </div>
        `;

    return;
  }

  container.innerHTML = "";

  filtered.forEach((listing) => {
    container.innerHTML += `

        <article class="admin-card">


        <img 
        src="${listing.image || "assets/default-listing.webp"}"
        alt="${listing.title}"
        loading="lazy" decoding="async"
        >



        <div class="admin-info">


        <span class="listing-card-tag">
        ${listing.category}
        </span>


        <h3>${listing.title}</h3>


        <p>
        ${listing.location || ""}
        </p>


        <p>
        ${listing.description}
        </p>


        </div>



        <div class="admin-status">

        <span class="${listing.status}">
${listing.status}
</span>


        ${listing.featured ? "<span class='featured'>Featured</span>" : ""}


        </div>




        <div class="admin-actions">


        <button class="approve" data-action="approve" data-id="${listing.id}">
        ${listing.approved ? "Unapprove" : "Approve"}
        </button>


        <button class="feature" data-action="feature" data-id="${listing.id}">
        ${listing.featured ? "Remove Feature" : "Feature"}
        </button>

        <button class="reject" data-action="reject" data-id="${listing.id}">Reject</button>


        <button class="delete" data-action="delete" data-id="${listing.id}">
        Delete
        </button>


        </div>


        </article>

        `;
  });

  addButtonEvents();
}

// -----------------------
// BUTTON EVENTS
// -----------------------

function addButtonEvents() {
  document.querySelectorAll(".admin-actions button").forEach((button) => {
    button.onclick = () => {
      const id = button.dataset.id;

      const action = button.dataset.action;

      if (action === "approve") approveListing(id);

      if (action === "feature") featureListing(id);

      if (action === "reject") rejectListing(id);

      if (action === "delete") deleteListing(id);
    };
  });
}

window.rejectListing = async(id)=>{


const note =
prompt(
"Reason for rejection?"
);



await supabase

.from("listings")

.update({

status:"rejected",

admin_note:note

})

.eq(
"id",
id
);



await createLog(
id,
"Rejected listing"
);



loadListings();


}

// -----------------------
// APPROVE
// -----------------------

window.approveListing = async(id)=>{


const listing =
listings.find(x=>x.id===id);



const { data, error } = await supabase
    .from("listings")
    .update({
        approved: true,
        status: "approved"
    })
    .eq("id", id)
    .select();


console.log("Update result:", data);
console.log("Update error:", error);



await createLog(
listing.id,
`Changed status to ${listing.status}`
);



loadListings();


}

// -----------------------
// FEATURE
// -----------------------
window.featureListing = async(id)=>{


const listing =
listings.find(x=>x.id===id);



if(!listing.featured){


await supabase

.from("listings")

.update({

featured:false

})

.eq(
"featured",
true
);


}



await supabase

.from("listings")

.update({

featured:
!listing.featured

})

.eq(
"id",
id
);



await createLog(
id,
listing.featured
?
"Removed featured"
:
"Made featured"
);



loadListings();


}

// -----------------------
// DELETE
// -----------------------

async function deleteListing(id) {
  const confirmDelete = confirm("Delete this listing?");

  if (!confirmDelete) return;

  const listing = listings.find((x) => x.id === id);

  // remove image

  if (listing.image) {
    const path = listing.image.split("/").pop();

    await supabase.storage

      .from("listing-images")

      .remove([path]);
  }

  await supabase

    .from("listings")

    .delete()

    .eq("id", id);

  loadListings();
}

// -----------------------
// SEARCH
// -----------------------

searchInput.addEventListener("input", () => {
  searchTerm = searchInput.value;

  renderListings();
});

// -----------------------
// CATEGORY
// -----------------------

categoryFilter.addEventListener("change", () => {
  category = categoryFilter.value;

  renderListings();
});

// -----------------------
// TABS
// -----------------------

document.querySelectorAll(".tab").forEach((button) => {
  button.onclick = () => {
    document
      .querySelectorAll(".tab")
      .forEach((btn) => btn.classList.remove("active"));

    button.classList.add("active");

    currentStatus = button.dataset.status;

    renderListings();
  };
});

async function createLog(
listingId,
action
){


const {

data:{
user

}

}
=
await supabase.auth.getUser();



await supabase

.from("admin_logs")

.insert({

admin_id:user.id,

listing_id:listingId,

action:action

});


}

checkAdmin();
