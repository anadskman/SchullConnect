import { supabase } from "./supabase.js";
import { escapeHTML } from "./utils.js";

const container = document.getElementById("myListings");

const empty = document.getElementById("emptyState");

loadMyListings();

async function loadMyListings() {
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    window.location.href = "profile.html";

    empty.innerHTML = `

    <h2>
    Sign in required
    </h2>

    <a href="profile.html">
    Login
    </a>

    `;

    return;
  }

  const { data, error } = await supabase

    .from("listings")

    .select("*")

    .eq("user_id", user.id)

    .order("created_at", {
      ascending: false,
    })
    .range(0, 19);

  if (error) {
    console.error(error);

    return;
  }

  if (!data.length) {
    empty.hidden = false;

    return;
  }

  container.innerHTML="";

data.forEach((listing) => {
    container.innerHTML += `


<a href="listing.html?id=${listing.id}" 
class="listing-link">


<article class="listing-card">


<div class="happening-now-image">

<img 

src="${listing.image || "assets/default-listing.webp"}"

alt="${listing.title}"
loading="lazy" decoding="async"

>

</div>



<div class="listing-card-right">


<div class="listing-card-tag">

${escapeHTML(listing.category)}

</div>



<h3 class="listing-card-title">

${escapeHTML(listing.title)}

</h3>



<p>

${escapeHTML(listing.location) || ""}

</p>



<p class="listing-card-desc">

Status:
${listing.approved ? "Live" : "Pending approval"}

</p>



</div>


</article>


</a>


`;
  });
}
