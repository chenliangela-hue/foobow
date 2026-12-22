// A hand-drawn map of Wuhan in one SVG. Water is drawn as nested lines, the way old Chinese maps draw it.
// It stands in for the live map and can stay as its fallback when tiles do not load.
const YANGTZE = 'M452 800C500 668 548 590 578 492S676 292 786 176 1000 26 1084-60';
const HAN = 'M-20 286C120 330 236 246 356 316S500 408 588 432';
const LAKES = [
  // East Lake: long inlets on the south and east shores, two causeways
  'M724 372C716 340 738 326 760 332 778 337 780 318 772 304 764 288 786 272 806 282 824 291 828 312 846 308 866 303 852 276 874 266 898 256 914 276 908 294 902 312 920 322 938 312 960 300 988 308 990 330 992 350 966 354 970 370 975 388 1006 380 1016 402 1026 426 1002 440 982 434 962 428 952 440 960 456 970 476 958 500 938 498 918 496 922 470 906 462 890 455 880 470 884 488 889 510 868 526 848 516 830 506 842 484 828 472 813 460 802 478 786 484 764 492 744 478 752 458 759 440 776 436 770 420 764 404 730 402 724 372Z',
  'M664 424C668 404 690 408 700 418 712 428 730 430 728 446 726 462 706 460 696 468 684 478 666 474 668 458 669 446 660 440 664 424Z',
  'M1058 436C1054 412 1078 402 1094 410 1110 418 1124 398 1142 410 1160 424 1146 442 1152 458 1160 482 1136 500 1118 490 1100 481 1096 500 1076 496 1052 490 1062 460 1058 436Z',
  'M664 640C668 614 694 616 710 626 728 636 742 612 764 622 788 634 776 656 784 672 792 694 766 706 748 696 730 688 724 708 702 704 674 698 660 668 664 640Z',
  'M206 566C216 544 236 556 248 560 264 566 284 556 288 576 292 598 266 598 254 606 238 616 224 604 214 598 200 590 200 578 206 566Z',
  'M222 116C236 94 258 108 274 108 294 108 318 92 330 114 340 136 314 142 302 152 288 164 278 152 262 160 240 172 210 140 222 116Z',
  'M846 676C856 652 880 666 898 664 918 662 944 650 954 674 964 700 934 700 926 716 914 738 890 722 874 728 846 736 836 702 846 676Z'
];
const nested = (d, widths, fill) => widths.map(w => `<path d="${d}" fill="none" stroke="var(--line-water)" stroke-width="${w}"/><path d="${d}" fill="none" stroke="${fill}" stroke-width="${w - 1.5}"/>`).join('');
const hill = (x, y, s, k = 0) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-46 20C-34 2-26-24-12-34-4-40 4-30 12-20 20-26 28-14 48 20Z" fill="url(#jade)"/><path d="M-46 20C-34 2-26-24-12-34-4-40 4-30 12-20 20-26 28-14 48 20" fill="none" stroke="var(--line-hill)" stroke-width="1.3" stroke-linecap="round"/><path d="M-13-31C-15-16-24-4-26 8M-6-31C0-18-4-6 2 6M14-18C18-8 24-2 26 8" fill="none" stroke="var(--line-hill)" stroke-width=".7" opacity=".6"/>${k ? '<path d="M-30 16h.1M-20 14h.1M8 14h.1M18 16h.1M30 17h.1" stroke="var(--tree)" stroke-width="4.200" stroke-linecap="round"/>' : ''}</g>`;
const roof = (x, y, s, tiers) => `<g transform="translate(${x} ${y}) scale(${s})" fill="var(--paper)" stroke="var(--line-roof)" stroke-width="1.3" stroke-linejoin="round" stroke-linecap="round">${Array.from({ length: tiers }, (_, i) => `<path d="M${-9 + i} ${-i * 11}h${18 - i * 2}v-7h${-(18 - i * 2)}Z"/><path d="M${-17 + i * 2} ${-6 - i * 11}q8-1 ${17 - i * 2}-7 9 6 ${17 - i * 2} 7Z" fill="var(--roof)"/>`).join('')}</g>`;
const boat = (x, y, r) => `<g transform="translate(${x} ${y}) rotate(${r})" fill="none" stroke="var(--line-roof)" stroke-width="1.4" stroke-linecap="round"><path d="M-11 0q11 7 22 0"/><path d="M0 1v-15q9 5 8 12Z" fill="var(--paper)"/></g>`;

export const mapArt = (view = '0 0 1200 760') => `<svg class="ink" viewBox="${view}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
<defs>
  <linearGradient id="jade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--hill-top)"/><stop offset=".62" stop-color="var(--hill-low)"/><stop offset="1" stop-color="var(--hill-low)" stop-opacity="0"/></linearGradient>
  <filter id="hand" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".018" numOctaves="3" seed="4"/><feDisplacementMap in="SourceGraphic" scale="9"/></filter>
  <filter id="shore" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".016" numOctaves="5" seed="11"/><feDisplacementMap in="SourceGraphic" scale="46" xChannelSelector="R" yChannelSelector="G"/></filter>
  <filter id="paper"><feTurbulence type="fractalNoise" baseFrequency=".7 .5" numOctaves="3" seed="9"/><feColorMatrix values="0 0 0 0 .45  0 0 0 0 .34  0 0 0 0 .2  0 0 0 .32 -.13"/></filter>
  <filter id="soft"><feGaussianBlur stdDeviation="26"/></filter>
  ${LAKES.map((d, i) => `<clipPath id="lake${i}"><path d="${d}"/></clipPath>`).join('')}
</defs>
<rect x="-400" y="-400" width="2000" height="1600" fill="var(--land)"/>
<g filter="url(#soft)" fill="var(--wash)"><ellipse cx="860" cy="560" rx="260" ry="90"/><ellipse cx="300" cy="190" rx="260" ry="80"/><ellipse cx="420" cy="620" rx="190" ry="70"/><ellipse cx="1080" cy="200" rx="200" ry="90"/></g>
<g filter="url(#hand)">
  ${nested(HAN, [27, 14], 'var(--water)')}
  ${nested(YANGTZE, [78, 60, 40, 18], 'var(--water)')}
  <path d="${HAN}" fill="none" stroke="var(--water)" stroke-width="8"/>
</g><g filter="url(#shore)">
  ${LAKES.map((d, i) => `<path d="${d}" fill="var(--water)"/><g clip-path="url(#lake${i})">${nested(d, i ? [26, 13] : [52, 34, 17], 'var(--water)')}</g><path d="${d}" fill="none" stroke="var(--line-shore)" stroke-width="1.7"/>`).join('')}
  <path d="M838 306C832 340 868 356 862 392S846 440 866 476" fill="none" stroke="var(--land)" stroke-width="6"/><path d="M838 306C832 340 868 356 862 392S846 440 866 476" fill="none" stroke="var(--line-shore)" stroke-width=".9" stroke-dasharray="2 5"/>
</g>
${[[1010, 566, .72], [866, 548, .8, 1], [958, 556, 1.02, 1], [910, 536, 1.45, 1], [1096, 566, .55], [770, 566, .55, 1], [526, 404, .62, 1], [492, 418, .5], [652, 540, .55, 1], [92, 520, 1.1], [150, 536, .8], [60, 170, .9], [128, 150, 1.25], [186, 172, .7], [1120, 240, 1.2], [1060, 262, .8], [1176, 258, .9], [340, 690, .9], [286, 704, .65], [1130, 640, 1.1], [1184, 652, .8]].map(h => hill(...h)).join('')}
<g fill="none" stroke="var(--line-roof)" stroke-width="1.3"><path d="M540 436 648 508M543 431 651 503"/><path d="M556 441v8M578 455v9M600 470v9M622 485v9" stroke-width="2.4"/></g>
${roof(456, 516, 1.25, 2)}${roof(488, 520, .8, 1)}${roof(640, 512, 1.15, 4)}${roof(792, 330, .85, 1)}
${boat(620, 402, -30)}${boat(520, 640, 14)}${boat(900, 414, 0)}${boat(740, 236, -30)}
<rect x="-400" y="-400" width="2000" height="1600" filter="url(#paper)" opacity=".55"/>
</svg>`;
