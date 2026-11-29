/**
 * @example
 * attachToggleListener({ socket, id: 'toggle-timer', type: QUESTION_ROOM_MESSAGE_TYPE.TOGGLE_TIMER, field: 'timer' });
 * // is equivalent to
 * document.getElementById('toggle-timer').addEventListener('click', function () {
 *   this.blur();
 *   socket.sendToServer({ type: QUESTION_ROOM_MESSAGE_TYPE.TOGGLE_TIMER, timer: this.checked });
 * });
 */
export default function attachToggleListener ({ socket, id, type, field }) {
  document.getElementById(id).addEventListener('click', function () {
    this.blur();
    socket.sendToServer({ type, [field]: this.checked });
  });
}
