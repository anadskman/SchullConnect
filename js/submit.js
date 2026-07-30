import { supabase } from "./supabase.js";

let selectedCategory = "";

// ======================
// Category Selection
// ======================

const buttons = document.querySelectorAll(".category-select button");

buttons.forEach((button) => {
  button.addEventListener("click", () => {
    buttons.forEach((btn) => btn.classList.remove("active"));

    button.classList.add("active");

    selectedCategory = button.dataset.category;

    document.getElementById("category").value = selectedCategory;
  });
});

async function compressImage(file) {
  return new Promise((resolve) => {
    const img = new Image();

    img.onload = () => {
      const canvas = document.createElement("canvas");

      const maxWidth = 1200;

      let width = img.width;
      let height = img.height;

      if (width > maxWidth) {
        height = height * (maxWidth / width);
        width = maxWidth;
      }

      canvas.width = width;
      canvas.height = height;

      const ctx = canvas.getContext("2d");

      ctx.drawImage(img, 0, 0, width, height);

      canvas.toBlob(
        (blob) => {
          resolve(blob);
        },
        "image/webp",
        0.8,
      );
    };

    img.src = URL.createObjectURL(file);
  });
}

// ======================
// Image Preview
// ======================

const imageInput = document.getElementById("image");
const preview = document.getElementById("preview");
const uploadContent = document.getElementById("uploadContent");

imageInput.addEventListener("change", () => {
  const file = imageInput.files[0];

  if (!file) return;

  preview.src = URL.createObjectURL(file);

  preview.hidden = false;

  uploadContent.style.display = "none";
});

// ======================
// Submit Form
// ======================

const form = document.getElementById("listingForm");

form.addEventListener("submit", async (e) => {
  e.preventDefault();

  if (!selectedCategory) {
    alert("Please choose a category.");

    return;
  }

  let imageUrl = "";

  const file = imageInput.files[0];

  // ======================
  // Upload Image
  // ======================

  if (file) {
    if (file.size > 15 * 1024 * 1024) {
      alert("Image must be under 15MB.");

      return;
    }

    if (!file.type.startsWith("image/")) {
      alert("Please upload an image.");

      return;
    }

    const compressed = await compressImage(file);

    const fileName = `${crypto.randomUUID()}.webp`;

    const { error: uploadError } = await supabase.storage
      .from("listing-images")
      .upload(fileName, compressed, {
        contentType: "image/webp",
        cacheControl: "31536000",
      });

    if (uploadError) {
      console.error(uploadError);

      alert("Image upload failed.");

      return;
    }

    imageUrl = supabase.storage

      .from("listing-images")

      .getPublicUrl(fileName).data.publicUrl;
  }

  // ======================
  // Create Listing
  // ======================

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    alert("Please login before posting.");

    return;
  }

  const contact_email = document.getElementById("email").value;

  const phone = document.getElementById("phone").value;

  const listing = {
    user_id: user.id,

    title: document.getElementById("title").value,

    description: document.getElementById("description").value,

    category: selectedCategory,

    location: document.getElementById("location").value,

    date: document.getElementById("date").value,

    image: imageUrl,

    contact_email: document.getElementById("email").value,

    phone: document.getElementById("phone").value,

    approved: false,

    featured: false,
  };

  const { error } = await supabase

    .from("listings")

    .insert(listing);

  if (error) {
    console.error("Insert error:", error);

    alert(error.message);

    return;
  }

  alert("Your listing has been submitted and is awaiting approval.");

  form.reset();

  buttons.forEach((btn) => btn.classList.remove("active"));

  selectedCategory = "";

  preview.hidden = true;

  preview.src = "";

  uploadContent.style.display = "block";
});
