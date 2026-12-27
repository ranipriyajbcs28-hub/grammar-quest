/**
 * Grammy Owl – Animated Emoji Guide Mascot!
 * Guides students step-by-step on every page AND connects directly to our
 * locally trained scikit-learn Grammar Topic Classifier (/api/guide/ask).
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

  let open = true;
  let avatarEl, bubbleEl, textEl, linkEl, inputEl, formEl;

  function say(emojiOrMood, message, actionUrl = null, actionLabel = 'Open Topic →') {
    if (!bubbleEl || !textEl) return;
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
    open = true;
    bubbleEl.style.display = 'block';
  }

  function init() {
    avatarEl = document.getElementById('guide-avatar');
    bubbleEl = document.getElementById('guide-bubble');
    textEl = document.getElementById('guide-text');
    linkEl = document.getElementById('guide-link');
    inputEl = document.getElementById('guide-input');
    formEl = document.getElementById('guide-form');
    const closeBtn = document.getElementById('guide-close');

    if (!avatarEl || !bubbleEl) return;

    avatarEl.addEventListener('click', () => {
      window.GQSound?.click();
      open = !open;
      bubbleEl.style.display = open ? 'block' : 'none';
    });

    if (closeBtn) {
      closeBtn.addEventListener('click', () => {
        open = false;
        bubbleEl.style.display = 'none';
      });
    }

    if (formEl && inputEl) {
      formEl.addEventListener('submit', async (e) => {
        e.preventDefault();
        const q = inputEl.value.trim();
        if (!q) return;
        say('think', 'Let me check my trained Grammar Quest brain... 🧠');
        try {
          const res = await fetch('/api/guide/ask', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ query: q }),
          });
          const data = await res.json();
          if (!res.ok) {
            say('oops', data.error || 'Could not classify that sentence right now.');
            return;
          }
          inputEl.value = '';
          window.GQSound?.correct();
          say(
            'study',
            data.message,
            data.url,
            `Study ${data.topic_name.split(' ')[0]} Rules →`
          );
        } catch {
          say('oops', 'Oops! Could not reach my helper right now. Please try again!');
        }
      });
    }
  }

  document.addEventListener('DOMContentLoaded', init);
  return { say };
})();
