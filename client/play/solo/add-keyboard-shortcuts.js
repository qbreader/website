function click (id) {
  document.getElementById(id)?.click();
}

/**
 * Adds the singleplayer keyboard shortcuts. Keys for controls a page doesn't have do nothing.
 * @param {object} options
 * @param {import('../../../shared/rooms/QuestionRoom.js').default} options.room
 * @param {() => string | undefined} options.getQuestionId - the id of the question being read
 */
export default function addKeyboardShortcuts ({ room, getQuestionId }) {
  document.addEventListener('keydown', (event) => {
    if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)) { return; }

    switch (event.key?.toLowerCase()) {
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
      case 'y': return navigator.clipboard.writeText(getQuestionId() ?? '');
      case '0': return click(`checkbox-${room.pointsPerPart?.length}`);
      case '1': return click('checkbox-1');
      case '2': return click('checkbox-2');
      case '3': return click('checkbox-3');
      case '4': return click('checkbox-4');
    }
  });
}
