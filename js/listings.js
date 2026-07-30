import { supabase } from "./supabase.js";

const listingContainer = document.getElementById("listings");

const featuredContainer = document.getElementById("featured");

async function loadListings() {
  const { data, error } = await supabase

    .from("listings")

    .select("*")

    .eq("approved", true)

    .order("featured", {
      ascending: false,
    })

    .order("created_at", {
        ascending: false,
    })
    .range(0, 19)

    .limit(10);

  if (error) {
    console.error(error);
    return;
  }

  createFeatured(data[0]);

  createCards(data);
}

function createFeatured(listing) {
    if(!featuredContainer) return;

    if (!listing) return;

    featuredContainer.innerHTML = `

        <div class="featured-card-img">
            <div class="featured-tag">
                <p>Featured</p>
            </div>
            <img src="${listing.image || 'assets/default-listing.webp'}" loading="lazy" decoding="async" alt="${listing.title}">
        </div>
        <div class="featured-card-right">
            <!--<div class="breadcrumb"></div>-->
            <div class="featured-card-info">
                <p class="featured-card-title">${listing.title}</p>
                <p class="featured-card-desc">${listing.description}</p>
            </div>
            <a href="listing.html?id=${listing.id}" class="btn primary listing-btn">View <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-chevron-right-icon lucide-chevron-right"><path d="m9 18 6-6-6-6"/></svg>
            </a>
        </div>

    `;
}

function createCards(listings) {
    if(!listingContainer) return;
  listingContainer.innerHTML = "";

    listings.forEach((listing) => {
        listingContainer.innerHTML += `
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

        `;
  });
}

loadListings();
