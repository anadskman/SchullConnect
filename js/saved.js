import { supabase } from "./supabase.js";

const container = document.getElementById("savedListings");
const emptyState = document.getElementById("emptyState");

loadSavedListings();

async function loadSavedListings() {

    // Get current user
    const {
        data: { user }
    } = await supabase.auth.getUser();

    if (!user) {

        emptyState.hidden = false;

        emptyState.innerHTML = `
            <h2>Sign in required</h2>
            <p>Create an account to save listings.</p>
            <a href="profile.html" class="btn primary">
                Sign In
            </a>
        `;

        return;
    }

    // Get saved listings
    const { data, error } = await supabase

        .from("saved_listings")

        .select(`
            listing:listings (
                *
            )
        `)

        .eq("user_id", user.id)

        .order("created_at", { ascending: false });

    if (error) {

        console.error(error);

        container.innerHTML = `
            <p>Unable to load saved listings.</p>
        `;

        return;
    }

    if (!data.length) {

        emptyState.hidden = false;

        return;
    }

    data.forEach(item => {

        const listing = item.listing;

        if(!listing) return;

        container.insertAdjacentHTML("beforeend", `

<a href="listing.html?id=${listing.id}" class="listing-link">

    <article class="listing-card">

        <div class="listing-image">

            <img
                src="${listing.image || "assets/placeholder.webp"}"
                alt="${listing.title}">

        </div>

        <div class="listing-content">

            <span class="listing-card-tag">

                ${listing.category}

            </span>

            <h3>

                ${listing.title}

            </h3>

            <p>

                ${listing.location || ""}

            </p>

            <p>

                ${listing.description}

            </p>

        </div>

    </article>

</a>

        `);

    });

}