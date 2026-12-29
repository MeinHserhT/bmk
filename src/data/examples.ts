import { encodeBookmarklet } from '../core/bookmarklet'
import type { Language } from '../core/types'

export type ExampleCategory = 'page' | 'navigation' | 'devtools'

export interface BookmarkletExample {
  id: string
  category: ExampleCategory
  title: Record<Language, string>
  description: Record<Language, string>
  bookmarkletName: string
  code: string
  preminified: string
}

export const EXAMPLES: BookmarkletExample[] = [
  {
    id: 'hello-world',
    category: 'page',
    title: {
      vi: 'Xin chào (Khởi đầu)',
      en: 'Hello World',
    },
    description: {
      vi: 'Hiện tiêu đề và URL trang hiện tại.',
      en: 'Alert the current page title and URL.',
    },
    bookmarkletName: 'Hello Page',
    code: `// Display current page title and URL
const title = document.title;
const url = window.location.href;
alert(\`Page: \${title}\\nURL: \${url}\`);`,
    preminified: `void(()=>{const e=document.title,t=window.location.href;alert(\`Page: \${e}\\nURL: \${t}\`)})()`,
  },
  {
    id: 'copy-markdown-link',
    category: 'page',
    title: {
      vi: 'Chép link Markdown',
      en: 'Copy Markdown Link',
    },
    description: {
      vi: 'Chép [Tiêu đề](URL) vào clipboard hoặc prompt.',
      en: 'Copy [Title](URL) to clipboard with prompt fallback.',
    },
    bookmarkletName: 'Copy MD Link',
    code: `// Copy current page as a Markdown link
const markdown = \`[\${document.title}](\${location.href})\`;
if (navigator.clipboard && navigator.clipboard.writeText) {
  navigator.clipboard.writeText(markdown).then(
    () => alert('Copied: ' + markdown),
    () => prompt('Copy Markdown link:', markdown)
  );
} else {
  prompt('Copy Markdown link:', markdown);
}`,
    preminified: `void(()=>{const e=\`[\${document.title}](\${location.href})\`;navigator.clipboard&&navigator.clipboard.writeText?navigator.clipboard.writeText(e).then(()=>alert("Copied: "+e),()=>prompt("Copy Markdown link:",e)):prompt("Copy Markdown link:",e)})()`,
  },
  {
    id: 'org-mode-link',
    category: 'page',
    title: {
      vi: 'Tạo link Org-mode',
      en: 'Org-mode Link',
    },
    description: {
      vi: 'Tạo cú pháp [[URL][Title]] cho Emacs Org-mode.',
      en: 'Format the page as an Emacs [[URL][Title]] link.',
    },
    bookmarkletName: 'Org-mode Link',
    code: `// Classic caiorss Org-mode hyperlink generator
const orgLink = "[[" + document.URL + "][" + document.title + "]]";
prompt("Press Ctrl+C to copy this org-mode hyperlink:", orgLink);`,
    preminified: `void(()=>{const e="[["+document.URL+"]["+document.title+"]]";prompt("Press Ctrl+C to copy this org-mode hyperlink:",e)})()`,
  },
  {
    id: 'web-archive',
    category: 'navigation',
    title: {
      vi: 'Mở trên Web Archive',
      en: 'Open in Web Archive',
    },
    description: {
      vi: 'Mở bản lưu Wayback Machine của trang ở tab mới.',
      en: 'Open the current URL on Wayback Machine in a new tab.',
    },
    bookmarkletName: 'Web Archive',
    code: `// Open current URL in Wayback Machine
const archiveUrl = "https://web.archive.org/web/*/" + encodeURI(window.location.href);
window.open(archiveUrl, "_blank", "noopener");`,
    preminified: `void(()=>{const e="https://web.archive.org/web/*/"+encodeURI(window.location.href);window.open(e,"_blank","noopener")})()`,
  },
  {
    id: 'submit-reddit',
    category: 'navigation',
    title: {
      vi: 'Đăng trang lên Reddit',
      en: 'Submit to Reddit',
    },
    description: {
      vi: 'Hỏi subreddit và mở trang đăng bài kèm tiêu đề, URL.',
      en: 'Prompt for a subreddit and prefill Reddit submit.',
    },
    bookmarkletName: 'Post to Reddit',
    code: `// Prompt for subreddit and open Reddit submit page in a new tab
const subreddit = prompt("Enter subreddit name:", "javascript");
if (subreddit) {
  const target =
    "https://www.reddit.com/r/" +
    encodeURIComponent(subreddit.trim()) +
    "/submit?title=" +
    encodeURIComponent(document.title) +
    "&url=" +
    encodeURIComponent(window.location.href);
  window.open(target, "_blank", "noopener");
}`,
    preminified: `void(()=>{const e=prompt("Enter subreddit name:","javascript");if(e){const t="https://www.reddit.com/r/"+encodeURIComponent(e.trim())+"/submit?title="+encodeURIComponent(document.title)+"&url="+encodeURIComponent(window.location.href);window.open(t,"_blank","noopener")}})()`,
  },
  {
    id: 'inject-css',
    category: 'devtools',
    title: {
      vi: 'Chèn CSS ngoài',
      en: 'Inject External CSS',
    },
    description: {
      vi: 'Gắn thẻ <link rel="stylesheet"> từ URL vào <head>.',
      en: 'Append a remote stylesheet <link> into document.head.',
    },
    bookmarkletName: 'Inject CSS',
    code: `// Append an external stylesheet to the active page
const cssUrl = prompt("Stylesheet URL:", "");
if (cssUrl && cssUrl.trim()) {
  const link = document.createElement("link");
  link.rel = "stylesheet";
  link.type = "text/css";
  link.href = cssUrl.trim();
  document.head.appendChild(link);
}`,
    preminified: `void(()=>{const e=prompt("Stylesheet URL:","");if(e&&e.trim()){const t=document.createElement("link");t.rel="stylesheet",t.type="text/css",t.href=e.trim(),document.head.appendChild(t)}})()`,
  },
  {
    id: 'reading-width',
    category: 'page',
    title: {
      vi: 'Chế độ đọc 780px',
      en: 'Toggle 780px Reading Width',
    },
    description: {
      vi: 'Thu gọn nội dung về 780px căn giữa, bấm lại để tắt.',
      en: 'Toggle a centered 780px column on document.body.',
    },
    bookmarkletName: 'Reading Width',
    code: `// Toggle centered 780px reading column on document.body
const body = document.body;
const active = body.dataset.bmkReadMode === "1";
if (active) {
  body.style.maxWidth = "";
  body.style.margin = "";
  delete body.dataset.bmkReadMode;
} else {
  body.style.maxWidth = "780px";
  body.style.margin = "0 auto";
  body.dataset.bmkReadMode = "1";
}`,
    preminified: `void(()=>{const e=document.body;"1"===e.dataset.bmkReadMode?(e.style.maxWidth="",e.style.margin="",delete e.dataset.bmkReadMode):(e.style.maxWidth="780px",e.style.margin="0 auto",e.dataset.bmkReadMode="1")})()`,
  },
  {
    id: 'outline-dom',
    category: 'devtools',
    title: {
      vi: 'Khung viền Debug DOM',
      en: 'Toggle DOM Outlines',
    },
    description: {
      vi: 'Bật/tắt viền 1px mọi phần tử để soi lỗi bố cục.',
      en: 'Toggle 1px outlines on every element to debug layout.',
    },
    bookmarkletName: 'Outline DOM',
    code: `// Toggle 1px debug outlines across all elements
const styleId = "__bmk_outline_debug__";
const existing = document.getElementById(styleId);
if (existing) {
  existing.remove();
} else {
  const style = document.createElement("style");
  style.id = styleId;
  style.textContent = "* { outline: 1px solid rgba(184, 59, 20, 0.45) !important; }";
  document.head.appendChild(style);
}`,
    preminified: `void(()=>{const e="__bmk_outline_debug__",t=document.getElementById(e);if(t)t.remove();else{const o=document.createElement("style");o.id=e,o.textContent="* { outline: 1px solid rgba(184, 59, 20, 0.45) !important; }",document.head.appendChild(o)}})()`,
  },
  {
    id: 'invert-night',
    category: 'page',
    title: {
      vi: 'Đảo màu đọc ban đêm',
      en: 'Night Color Invert',
    },
    description: {
      vi: 'Đảo màu toàn trang nhưng giữ nguyên màu ảnh, video.',
      en: 'Invert page colors while preserving images and video.',
    },
    bookmarkletName: 'Night Invert',
    code: `// Toggle night inversion filter while preserving media
const styleId = "__bmk_night_invert__";
const existing = document.getElementById(styleId);
if (existing) {
  existing.remove();
} else {
  const style = document.createElement("style");
  style.id = styleId;
  style.textContent =
    "html { filter: invert(0.92) hue-rotate(180deg); background: #111; } img, video, picture { filter: invert(1) hue-rotate(180deg); }";
  document.head.appendChild(style);
}`,
    preminified: `void(()=>{const e="__bmk_night_invert__",t=document.getElementById(e);if(t)t.remove();else{const o=document.createElement("style");o.id=e,o.textContent="html { filter: invert(0.92) hue-rotate(180deg); background: #111; } img, video, picture { filter: invert(1) hue-rotate(180deg); }",document.head.appendChild(o)}})()`,
  },
  {
    id: 'async-meta-copy',
    category: 'devtools',
    title: {
      vi: 'Chép Metadata (Async)',
      en: 'Copy Page Metadata (Async)',
    },
    description: {
      vi: 'Chép JSON metadata trang bằng top-level await.',
      en: 'Copy page metadata JSON using top-level await.',
    },
    bookmarkletName: 'Copy Meta JSON',
    code: `// Top-level await is auto-wrapped in void (async () => { ... })()
const getMeta = (name) =>
  document.querySelector(\`meta[name="\${name}"]\`)?.getAttribute("content") ?? "";

const payload = {
  title: document.title,
  url: location.href,
  description: getMeta("description"),
  headings: document.querySelectorAll("h1, h2, h3").length,
  links: document.links.length,
};

const json = JSON.stringify(payload, null, 2);
await navigator.clipboard.writeText(json);
alert("Copied page metadata JSON (" + json.length + " chars)");`,
    preminified: `void(async()=>{const e=e=>document.querySelector(\`meta[name="\${e}"]\`)?.getAttribute("content")??"",t=JSON.stringify({title:document.title,url:location.href,description:e("description"),headings:document.querySelectorAll("h1, h2, h3").length,links:document.links.length},null,2);await navigator.clipboard.writeText(t),alert("Copied page metadata JSON ("+t.length+" chars)")})()`,
  },
]

export function getExampleBookmarkletUrl(example: BookmarkletExample): string {
  return encodeBookmarklet(example.preminified, 'compact')
}
