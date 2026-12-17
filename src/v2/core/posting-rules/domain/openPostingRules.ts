/** Mở trang cấu hình quy tắc hạch toán (router của app nghe `popstate`) */
export function openPostingRulesPage(missing = false) {
  const tab = missing ? "?tab=missing" : "";
  window.history.pushState(null, "", `/posting-rules-finance${tab}`);
  window.dispatchEvent(new PopStateEvent("popstate"));
}
