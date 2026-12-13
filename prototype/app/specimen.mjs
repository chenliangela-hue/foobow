// Six original botanical silhouettes, independent of platform symbol fonts.
export function specimen(id) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 80 80');
  svg.setAttribute('aria-hidden', 'true');
  function draw(tag, attributes) {
    const node = document.createElementNS(svg.namespaceURI, tag);
    for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, value);
    svg.append(node);
  }
  const green = '#457052';
  draw('path', { d: 'M33 72 Q47 55 40 26', stroke: green, 'stroke-width': 2, fill: 'none' });
  draw('path', { d: 'M40 61 Q21 62 17 45 Q32 46 40 61M40 57 Q60 54 62 40 Q46 40 40 57', fill: green });
  if (id === 4) {
    for (let i = 0; i < 7; i++) {
      draw('path', { d: 'M0 1Q-16 1 -23 -14Q-5 -11 0 1Q8 -12 23 -14Q15 0 0 1',
        transform: 'translate(41 ' + (52 - 6 * i) + ') scale(' + (1.14 - .13 * i) + ')', fill: green });
    }
    return svg;
  }
  const [number, tint, shape] = [
    [3,green,'M40 31C15 20 29 1 40 11C52 2 63 22 40 31'],
    [12,'#bc4b3c','M40 31Q24 9 40 5Q56 9 40 31'],
    [9,'#905782','M40 31Q31 19 40 4Q49 19 40 31'],
    [3,'#525795','M40 31Q18 7 40 4Q62 7 40 31M40 31Q52 12 61 21Q61 39 40 31'],
    null,
    [8,'#fdfbef','M40 31C22 3 58 3 40 31']
  ][id];
  for (let i = 0; i < number; i++) {
    draw('path', { d: shape, fill: tint, stroke: id === 5 ? '#ae8650' : '#fff7df', 'stroke-width': .85,
      transform: 'rotate(' + 360 * i / number + ' 40 31)' });
  }
  draw('circle', { cx: 40, cy: 31, r: id ? 7 : 2, fill: '#efb347' });
  return svg;
}
