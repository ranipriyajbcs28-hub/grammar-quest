/**
 * Grammy Owl – Animated Emoji Guide Mascot!
 * Description / bubble stays HIDDEN until the user clicks the emoji avatar.
 * Connects to our locally trained scikit-learn Grammar Topic Classifier (/api/guide/ask)
 * and strictly returns GUIDANCE / HINTS ONLY (never direct quiz answers).
 */
window.EmojiGuide = (function () {
  const MOODS = {
    excited: '🤩',
    happy: '😊',
    study: '🦉',
    think: '🤔',
    cheer: '🥳',
    fire: '🔥',
    trophy: '🏆',
    oops: '😅',
    welcome: '👋',
  };

  let open = false;
  let avatarEl, bubbleEl, textEl, linkEl, inputEl, formEl, dotEl;

  function setVisible(isVisible) {
    open = Boolean(isVisible);
    if (bubbleEl) bubbleEl.style.display = open ? 'block' : 'none';
    if (open && dotEl) dotEl.style.display = 'none';
  }

  function say(emojiOrMood, message, actionUrl = null, actionLabel = 'Open Topic →', forceOpen = false) {
    if (!textEl) return;
    if (avatarEl) {
      avatarEl.textContent = MOODS[emojiOrMood] || emojiOrMood || '🦉';
    }
    textEl.textContent = message;
    if (linkEl) {
      if (actionUrl) {
        linkEl.href = actionUrl;
        linkEl.textContent = actionLabel;
        linkEl.style.display = 'inline-block';
      } else {
        linkEl.style.display = 'none';
      }
    }
    if (forceOpen) {
      setVisible(true);
    } else if (!open && dotEl) {
      dotEl.style.display = 'block';
    }
  }

  function init() {
    avatarEl = document.getElementById('guide-avatar');
    bubbleEl = document.getElementById('guide-bubble');
    textEl = document.getElementById('guide-text');
    linkEl = document.getElementById('guide-link');
    inputEl = document.getElementById('guide-input');
    formEl = document.getElementById('guide-form');
    dotEl = document.getElementById('guide-dot');
    const closeBtn = document.getElementById('guide-close');

    if (!avatarEl || !bubbleEl) return;

    // Always start collapsed until the user clicks the emoji
    setVisible(false);

    avatarEl.addEventListener('click', () => {
      window.GQSound?.click();
      setVisible(!open);
    });

    if (closeBtn) {
      closeBtn.addEventListener('click', () => {
        setVisible(false);
      });
    }

    if (formEl && inputEl) {
      formEl.addEventListener('submit', async (e) => {
        e.preventDefault();
        const q = inputEl.value.trim();
        if (!q) return;
        say('think', 'Let me check my trained Grammar Quest brain... 🧠', null, '', true);
        try {
          const res = await fetch('/api/guide/ask', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ query: q }),
          });
          const data = await res.json();
          if (!res.ok) {
            say('oops', data.error || 'Could not classify that sentence right now.', null, '', true);
            return;
          }
          inputEl.value = '';
          window.GQSound?.correct();
          say(
            'study',
            data.message,
            data.url,
            `Study ${data.topic_name.split(' ')[0]} Rules →`,
            true
          );
        } catch {
          say('oops', 'Oops! Could not reach my helper right now. Please try again!', null, '', true);
        }
      });
    }
  }

  document.addEventListener('DOMContentLoaded', init);
  return { say, open: () => setVisible(true), close: () => setVisible(false) };
})();
