import { supabase } from "./supabase.js";

const container = document.getElementById("results");

const search = document.getElementById("search");

const chips = document.querySelectorAll(".chip");

const sort = document.getElementById("sort");

const empty = document.getElementById("emptyState");

let category = "";

let query = "";

let page = 0;

const PAGE_SIZE = 20;

async function loadListings(reset = true) {
  let request = supabase

    .from("listings")

    .select("*")

    .eq("approved", true);

  if (category) {
    request = request.eq("category", category);
  }

  if (query) {
    request = request.or(
      `title.ilike.%${query}%,
description.ilike.%${query}%,
location.ilike.%${query}%`,
    );
  }

  switch (sort.value) {
    case "oldest":
      request = request.order("created_at", { ascending: true });

      break;

    case "featured":
      request = request
        .order("featured", { ascending: false })
        .order("created_at", { ascending: false });

      break;

    default:
      request = request.order("created_at", { ascending: false });
  }

  request = request.range(page * PAGE_SIZE, (page + 1) * PAGE_SIZE - 1);

  const { data, error } = await request;

  if (error) {
    console.error(error);

    return;
  }

  if (reset) {
    container.innerHTML = "";
  }

  data.forEach(createCard);

  empty.hidden = data.length > 0;
}

function createCard(listing) {
  container.insertAdjacentHTML(
    "beforeend",

    `
        <a href="listing.html?id=${listing.id}" class="listing-link">
            <article class="listing-card">
                <div class="happening-now-image">
                    <img src="${listing.image || 'assets/default-listing.webp'}" loading="lazy" decoding="async" alt="${listing.title}">
                </div>
                <div class="listing-card-right"><!--All Live-->
                    <div class="listing-card-tag">${listing.category}</div>
                    <h3 class="listing-card-title">${listing.title}</h3>
                    <p class="listing-card-date">${listing.date}</p>
                    <p class="listing-card-location">${listing.location}</p>
                    <p class="listing-card-desc">${listing.description}</p>
                </div>
            </article>
        </a>
`,
  );
}

search.addEventListener(
  "input",

  () => {
    query = search.value;

    page = 0;

    loadListings();
  },
);

chips.forEach((chip) => {
  chip.onclick = () => {
    chips.forEach((c) => c.classList.remove("active"));

    chip.classList.add("active");

    category = chip.dataset.category;

    page = 0;

    loadListings();
  };
});

sort.onchange = () => {
  page = 0;

  loadListings();
};

document.getElementById("loadMore").onclick = () => {
  page++;

  loadListings(false);
};

loadListings();
