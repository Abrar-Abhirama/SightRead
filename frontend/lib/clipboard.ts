export async function copyText(text: string): Promise<void> {
  if (navigator.clipboard) {
    try {
      await navigator.clipboard.writeText(text);
      return;
    } catch {
      return copyWithFallback(text);
    }
  }

  return copyWithFallback(text);
}

function copyWithFallback(text: string): void {
  if (!copyWithTextarea(text)) {
    throw new Error("Clipboard tidak tersedia pada browser ini.");
  }
}

function copyWithTextarea(text: string): boolean {
  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.select();
  const copied = document.execCommand("copy");
  textarea.remove();
  return copied;
}
