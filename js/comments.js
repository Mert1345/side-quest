/* Community form: pressing "Post" adds the comment as a new row under the selected game's thread.
   Comments are kept in browser storage (localStorage), so they survive a page reload. */

const form = document.getElementById("comment-form");
const STORAGE_KEY = "sq-comments";

/* Adds a comment to the given thread's comment list. */
function addComment(threadId, username, message) {
  const thread = document.getElementById(threadId);
  if (!thread) return;
  const replies = thread.querySelector(".replies");

  // <div class="reply"><span class="avatar">…</span><p><strong>name</strong> message</p></div>
  const row = document.createElement("div");
  row.className = "reply new";

  const avatar = document.createElement("span");
  avatar.className = "avatar small blue";
  avatar.textContent = username.charAt(0).toUpperCase();

  const text = document.createElement("p");
  const name = document.createElement("strong");
  name.textContent = username;            // textContent: typed HTML is not run as code
  text.append(name, message);

  row.append(avatar, text);
  replies.append(row);

  // Update the "Show 3 comments" count and keep the comments open
  const count = replies.querySelectorAll(".reply").length;
  replies.querySelector("summary").textContent = "Show " + count + " comments";
  replies.open = true;
}

/* Reads saved comments (returns an empty list if storage is broken or unavailable). */
function readSaved() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch (error) {
    return [];
  }
}

// When the page opens, add back previously posted comments
readSaved().forEach(c => addComment(c.thread, c.username, c.message));

form.addEventListener("submit", event => {
  event.preventDefault();                 // stop the form from reloading the page

  const comment = {
    thread: form.thread.value,
    username: form.username.value.trim(),
    message: form.message.value.trim()
  };
  if (!comment.username || !comment.message) return;

  addComment(comment.thread, comment.username, comment.message);

  const saved = readSaved();
  saved.push(comment);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
  } catch (error) {
    // If storage is disabled the comment still shows, it's just lost on reload
  }

  form.reset();
  document.getElementById(comment.thread).scrollIntoView({ behavior: "smooth" });
});
