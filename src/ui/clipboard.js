let toastTimer = 0;

export function announce(message) {
  const region = document.getElementById('sr-announcer');
  if (!region) {
    return;
  }
  region.textContent = '';
  // Brief delay ensures screen readers detect repeated identical messages.
  window.setTimeout(() => {
    region.textContent = message;
  }, 30);
}

export function showToast(message, variant = 'default') {
  const region = document.getElementById('toast-region');
  if (!region) {
    return;
  }

  while (region.firstChild) {
    region.removeChild(region.firstChild);
  }

  const toast = document.createElement('div');
  toast.className = `toast${variant === 'error' ? ' is-error' : ''}`;
  toast.textContent = message;
  region.appendChild(toast);

  window.requestAnimationFrame(() => {
    toast.classList.add('is-visible');
  });

  if (toastTimer) {
    window.clearTimeout(toastTimer);
  }
  toastTimer = window.setTimeout(() => {
    toast.classList.remove('is-visible');
    window.setTimeout(() => {
      toast.remove();
    }, 220);
  }, 2400);
}

export async function copyText(text, label = 'Copied to clipboard') {
  if (!text) {
    showToast('Nothing to copy', 'error');
    announce('Nothing to copy');
    return false;
  }

  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
    } else {
      const temp = document.createElement('textarea');
      temp.value = text;
      temp.setAttribute('readonly', '');
      temp.style.position = 'fixed';
      temp.style.opacity = '0';
      document.body.appendChild(temp);
      temp.select();
      const copied = document.execCommand('copy');
      temp.remove();
      if (!copied) {
        throw new Error('Clipboard copy command failed');
      }
    }
    showToast(label);
    announce(label);
    return true;
  } catch {
    showToast('Could not copy automatically. Select and copy manually.', 'error');
    announce('Could not copy automatically.');
    return false;
  }
}
