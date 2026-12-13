// Which page of the picker you were last on, so picking a pal and coming
// back puts you where you left off (pal-picker.js). Going to the home page
// forgets it (script.js): starting again starts at page one.
//
// Every read and write is wrapped, since storage throws in private browsing.
const PAGE_KEY = 'petripals-picker-page';

export function savedPage(pageCount) {
  try {
    const page = Number(sessionStorage.getItem(PAGE_KEY));
    // A page that no longer exists (fewer pals than before) opens page one.
    return Number.isInteger(page) && page > 0 && page < pageCount ? page : 0;
  } catch {
    return 0;
  }
}

export function rememberPage(index) {
  try {
    sessionStorage.setItem(PAGE_KEY, String(index));
  } catch {
    // Nothing to remember it with: the picker opens page one next time.
  }
}

export function forgetPage() {
  try {
    sessionStorage.removeItem(PAGE_KEY);
  } catch {
    // Nothing was remembered either way.
  }
}
