const graphsChosen = {};
function tabsFor(node, key, names) {
  const panels = node.querySelectorAll('.visual'),
    switches = node.querySelectorAll('[data-viz]');
  function switchTo(i) {
    node.querySelector('.chart-name').textContent = names[i];
    panels.forEach((p, j) => (p.hidden = j !== i));
    switches.forEach((b, j) => b.setAttribute('aria-pressed', String(j === i)));
    graphsChosen[key] = i;
  }
  switches.forEach((b, i) => (b.onclick = () => switchTo(i)));
  switchTo(graphsChosen[key] || 0);
}
