const API = "/api/posts";

const postsBox =
  document.querySelector("#posts") ||
  document.querySelector("#feed") ||
  document.querySelector(".posts");

const postForm =
  document.querySelector("#postForm") ||
  document.querySelector("form");

async function loadPosts() {
  if (!postsBox) return;

  try {
    const res = await fetch(API);
    const posts = await res.json();

    postsBox.innerHTML = posts.length
      ? posts.map(post => `
          <div class="post">
            <h3>${post.username || post.name || "User"}</h3>
            <p>${post.content || post.text || post.message || ""}</p>
            <button onclick="likePost('${post.id || post._id}')">
              ❤️ ${post.likes || 0}
            </button>
          </div>
        `).join("")
      : "<p>Abhi koi post nahi hai.</p>";
  } catch (error) {
    postsBox.innerHTML = "<p>Backend se connect nahi ho raha.</p>";
  }
}

async function likePost(id) {
  await fetch(`${API}/${id}/like`, { method: "POST" });
  loadPosts();
}

if (postForm) {
  postForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const input =
      postForm.querySelector("textarea") ||
      postForm.querySelector("input[type='text']") ||
      postForm.querySelector("input");

    if (!input || !input.value.trim()) return;

    await fetch(API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        username: "User",
        content: input.value.trim()
      })
    });

    input.value = "";
    loadPosts();
  });
}

loadPosts();
