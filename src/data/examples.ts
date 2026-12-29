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
      en: 'Hello World (Starter)',
    },
    description: {
      vi: 'Hiển thị thông tin tiêu đề và URL trang hiện tại để kiểm tra nhanh bookmarklet.',
      en: 'Display the current page title and URL to verify your bookmarklet workflow.',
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
      vi: 'Sao chép liên kết Markdown',
      en: 'Copy Markdown Link',
    },
    description: {
      vi: 'Chép nhanh [Tiêu đề](URL) vào clipboard, tự động dùng prompt nếu trang chặn clipboard API.',
      en: 'Copy [Title](URL) to the clipboard, falling back to a prompt if clipboard access is blocked.',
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
      vi: 'Tạo liên kết Org-mode',
      en: 'Generate Org-mode Link',
    },
    description: {
      vi: 'Kinh điển từ caiorss: tạo cú pháp [[URL][Title]] cho Emacs Org-mode.',
      en: 'Classic caiorss recipe: format the current page as an Emacs Org-mode [[URL][Title]] hyperlink.',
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
      vi: 'Mở trang trong Web Archive',
      en: 'Open in Web Archive',
    },
    description: {
      vi: 'Tra cứu bản lưu lịch sử của trang hiện tại trên Wayback Machine trong tab mới.',
      en: 'Open the current URL on the Internet Archive Wayback Machine in a new tab.',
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
      vi: 'Đăng trang hiện tại lên Reddit',
      en: 'Submit Current URL to Reddit',
    },
    description: {
      vi: 'Hỏi tên subreddit và mở biểu mẫu đăng bài Reddit với sẵn tiêu đề và đường dẫn.',
      en: 'Prompt for a subreddit name and open the Reddit submit form prefilled with title and URL.',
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
      vi: 'Chèn file CSS ngoài vào trang',
      en: 'Inject External Stylesheet',
    },
    description: {
      vi: 'Nhập URL của tệp CSS bất kỳ để gắn trực tiếp thẻ <link rel="stylesheet"> vào <head>.',
      en: 'Prompt for a stylesheet URL and append a <link rel="stylesheet"> tag into document.head.',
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
      vi: 'Bật/tắt chế độ đọc 780px',
      en: 'Toggle 780px Reading Width',
    },
    description: {
      vi: 'Thu gọn độ rộng nội dung trang về 780px căn giữa cho dễ đọc bài viết dài, bấm lần 2 để khôi phục.',
      en: 'Constrain body width to 780px centered for long articles; click again to restore original layout.',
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
      vi: 'Bật/tắt khung viền Debug DOM',
      en: 'Toggle DOM Layout Outlines',
    },
    description: {
      vi: 'Vẽ đường viền mảnh 1px quanh mọi phần tử HTML để kiểm tra lỗi tràn ngang và căn lề.',
      en: 'Add a 1px outline around every DOM element to spot horizontal overflow and alignment issues.',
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
      en: 'Invert Colors for Night Reading',
    },
    description: {
      vi: 'Áp dụng filter invert nhẹ lên toàn trang nhưng giữ nguyên màu ảnh và video, bấm lại để tắt.',
      en: 'Toggle page-wide color inversion while preserving image and video colors.',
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
      vi: 'Sao chép Metadata (Async/Await)',
      en: 'Copy Page Metadata (Async/Await)',
    },
    description: {
      vi: 'Minh họa top-level await: tự động nhận diện và bọc void (async()=>{...})() an toàn.',
      en: 'Demonstrates top-level await: auto-detected and safely wrapped in void (async()=>{...})().',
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
