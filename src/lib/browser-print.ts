"use client";

/** Keeps the browser from using the application title as print metadata. */
export function printDocument() {
  const originalTitle = document.title;
  document.title = "\u200B";

  const restoreTitle = () => {
    document.title = originalTitle;
    window.removeEventListener("afterprint", restoreTitle);
  };

  window.addEventListener("afterprint", restoreTitle, { once: true });
  try {
    window.print();
  } catch (error) {
    restoreTitle();
    throw error;
  }
}
