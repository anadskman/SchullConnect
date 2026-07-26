const search = document.getElementById("search");

if(search){
  search.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      const query = search.value.trim();

      if (query) {
        window.location.href = `discover.html?q=${query}`;
      }
    }
  });
}