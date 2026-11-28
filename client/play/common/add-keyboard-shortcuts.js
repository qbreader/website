function click (id) {
  document.getElementById(id)?.click();
}

/** Keys for controls a page doesn't have do nothing. */
export default function addKeyboardShortcuts ({ room, getQuestionIdFn }) {
  document.addEventListener('keydown', (event) => {
    if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)) { return; }

    const key = event.key?.toLowerCase();
    // number keys toggle bonus parts, which only singleplayer rooms with bonuses keep score of
    if (!room.pointsPerPart && ['0', '1', '2', '3', '4'].includes(key)) { return; }

    switch (key) {
      case ' ': {
        const reveal = document.getElementById('reveal');
        click(reveal && !reveal.disabled ? 'reveal' : 'buzz');
        // Prevent spacebar from scrolling the page
        if (event.target === document.body) { event.preventDefault(); }
        break;
      }

      case 'e': return click('toggle-settings');
      case 'k': return document.querySelector('.card-header-clickable')?.click();
      case 'n': return click('next');
      case 'p': return click('pause');
      case 's': return click('next');
      // the newest history card is first in the DOM
      case 't': return document.querySelector('.star-tossup, .star-bonus')?.click();
      case 'y': return navigator.clipboard.writeText(getQuestionIdFn() ?? '');
      case '0': return click(`checkbox-${room.pointsPerPart.length}`);
      case '1': return click('checkbox-1');
      case '2': return click('checkbox-2');
      case '3': return click('checkbox-3');
      case '4': return click('checkbox-4');
    }
  });
}
