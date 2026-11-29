/** Sends the switch's value to the room under `field` whenever it is clicked. */
export default function attachToggleListener ({ socket, id, type, field }) {
  document.getElementById(id).addEventListener('click', function () {
    this.blur();
    socket.sendToServer({ type, [field]: this.checked });
  });
}
