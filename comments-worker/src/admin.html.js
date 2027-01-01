export default `<!doctype html>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex">
<title>Comment approval</title>
<style>body{background:#050805;color:#d9ffe0;font:16px/1.5 system-ui;max-width:40rem;margin:2rem auto;padding:0 1rem}
input,button{font:inherit;padding:.4rem .7rem;background:#0b140c;color:inherit;border:1px solid #164a22;border-radius:6px}
li{list-style:none;border-top:1px solid #164a22;padding:1rem 0}ul{padding:0}p{white-space:pre-wrap;overflow-wrap:anywhere}</style>
<h1>Comment approval</h1>
<form><input type="password" placeholder="Admin password" autocomplete="current-password" required> <button>Show comments</button></form>
<div id="status" role="status"></div><ul></ul>
<script>
const form = document.querySelector('form'), list = document.querySelector('ul'), status = document.querySelector('#status');
const call = (path, method) => fetch(path, { method, headers: { Authorization: 'Bearer ' + form.querySelector('input').value } });
const el = (tag, text) => Object.assign(document.createElement(tag), { textContent: text });
async function load() {
  const res = await call('/admin/comments', 'GET');
  const data = await res.json();
  list.replaceChildren();
  status.textContent = res.ok ? (data.length ? '' : 'No comments yet.') : data.error;
  if (!res.ok) return;
  for (const c of data) {
    const li = el('li', '');
    li.append(el('strong', c.name), ' on ' + c.post + (c.approved ? ' (shown)' : ' (waiting)'), el('p', c.message));
    const act = (label, method) => {
      const b = el('button', label);
      b.onclick = async () => { await call('/admin/comments/' + c.id, method); load(); };
      li.append(b, ' ');
    };
    if (!c.approved) act('Approve', 'POST');
    act('Delete', 'DELETE');
    list.append(li);
  }
}
form.onsubmit = (e) => { e.preventDefault(); load(); };
</script>`;
