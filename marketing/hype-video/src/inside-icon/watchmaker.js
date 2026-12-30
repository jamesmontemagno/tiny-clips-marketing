import { disc, ease, glow, gradient, group, line, path, pulse, rect, tau } from '../release-30/draw.js';

const cream = '#ffefc6',
  ink = '#371d31';
export function watchmaker(c, x, y, r, d) {
  // Match both the head and the eye line on a two-beat hover cycle.
  const awake = ease(d, 0.28, 2.46),
    sway = Math.sin(d * Math.PI);
  const chin = 5 - 17 * awake + 2 * sway,
    tilt = 0.043 * sway + (0.12 - 0.23 * awake);
  group(c, x, y, r / 200, 0, 1, () => {
    disc(c, 0, 7, 205, '#0a041560');
    disc(c, 0, 0, 201, '#56222b', '#fdf4de', 6);
    c.beginPath();
    c.arc(0, 0, 198, 0, tau);
    c.clip();
    const shade = (x1, y1, x2, y2, ...stops) => gradient(c, x1, y1, x2, y2, ...stops);
    const bronze = shade(-84, -82, -20, 55, '#712736', '#ffce7a', '#fff6c3', '#ad6120', '#f5bb62', '#661e1b');
    const hair = shade(-96, -100, 42, 52, '#9aa3be', cream, '#cfbbad', '#705467');
    glow(c, 145, -82, 313, 337, '#ffaa42c6');
    for (let i = 0; i < 18; i++) {
      const xx = Math.sin(i * 11.6) * 187,
        yy = Math.cos(i * 0.781) * 218;
      disc(c, xx, yy, 5 + i, '#ffe19432');
      glow(c, xx, yy, 56, 56, '#ffb45464');
    }
    path(
      c,
      'M-188 180Q-166 112-43 89H49Q153 102 201 179V233H-188Z',
      shade(-157, 121, 163, 178, '#164755', '#359099', '#124252', '#3fb3af')
    );
    path(c, 'M-40 96L6 202L47 97Z', shade(0, 113, 0, 194, cream, '#a99188'));
    path(c, 'M-51 81l-32 32 40 8-14 21L6 202Zm96 0 31 32-29 9 14 20L6 202Z', '#102939');
    path(c, 'M-113 112l20 94h26l-26-106m183-1-16 103h27l10-100', '#692f26', '#441c24', 3);
    for (const side of [-1, 1]) {
      disc(c, side * 91, 157, 7, '#ffba54', '#824828', 2);
      path(c, `M1 140L${35 * side} 126v30L1 148Z`, ink);
    }
    rect(c, -6, 137, 15, 13, 3, '#e69c42');
    group(c, 1, chin, 1, tilt, 1, () => {
      const skin = shade(-101, 54, 76, -38, '#672337', '#b85036', '#d77745', '#f99d66');
      for (const i of [-1, 1]) {
        disc(c, 84 * i, 2, 24, skin, ink, 2);
        disc(c, 91 * i, 0, 11, '#933d39');
      }
      path(c, 'M-80-105C-95-62-84 37-43 79Q14 121 56 69C89 23 90-73 57-107Z', skin, ink, 2);
      glow(c, 64, 9, 27, 17, '#d5373288');
      path(
        c,
        'M-80 42L-98-69Q-117-66-113-103Q-96-88-87-109C-46-182 29-158 42-119Q111-130 88-25L73-9L67-56Q44-67 40-95Q7-45-66-70L-65 26Z',
        hair,
        ink,
        3
      );
      path(
        c,
        'M-91-83C-53-79-36-166 31-119C-19-140-29-63-91-83M-31-79Q8-82 26-105Q-4-87-31-79M53-100Q83-104 86-71Q71-92 53-100',
        cream
      );
      path(c, 'M-82-62Q-92-23-72 13M73-63Q83-52 76-30', null, '#7b606a', 5);
      const blink = 1 - 0.96 * pulse(d, 1.42, 0.16);
      for (const i of [-1, 1]) {
        group(c, i * 40, -14, 1, 0, 1, () => {
          group(c, 0, 0, 1, 0, 1, () => {
            c.scale(1, blink);
            rect(c, -17, -21, 34, 42, 17, cream, ink, 3.5);
            const x = 8 * awake - 1,
              y = 8 - 8 * awake;
            disc(c, x, y, 12, '#281825');
            disc(c, x - 3, y - 5, 3.6, '#fff');
          });
          path(c, `M-18 -28 Q-8 ${-62 - 10 * awake} 25 -32 Q10 -35 -18 -28`, cream, ink, 2);
          line(c, -12, 28, -1, 30, '#933337', 2);
        });
      }
      path(
        c,
        'M-81 12Q-96 72-41 106L-45 93L-10 126L-8 111L5 129Q69 107 80 36L68 22Q40 51 3 36Q-44 54-81 12Z',
        shade(18, 39, -19, 114, '#fff7d9', '#dad4c8', '#9b99b5'),
        ink,
        2
      );
      path(c, `M-24 47 Q4 56 30 44 Q6 ${74 + 38 * awake}-24 47Z`, ink);
      path(c, 'M-10 59Q2 63 18 55Q8 70-10 59', cream);
      for (const i of [1, -1]) {
        group(c, 1, 22, 1, 0, 1, () => {
          c.scale(i, 1);
          path(c, 'M1 3C29-12 56 31 83 4Q63 49 1 21Z', shade(30, 2, 30, 32, cream, '#fff6da', '#afb0c3'), '#733746', 2);
          path(c, 'M20 50Q18 75 6 87L12 54M60 38Q52 63 26 84L45 43Z', '#f6e6c765');
        });
      }
      path(
        c,
        'M0-11C-2 12-14 12-13 25C-12 40 23 40 23 25Q23 16 14 9L9-12',
        shade(3, 32, 10, 0, '#893333', '#fc9262', '#dc7447')
      );
      disc(c, 11, 19, 5, '#ffce8a');
      path(c, 'M-94-5L-78-33L-56-30L-72 4Z', '#582f34', ink, 2);
      path(c, 'M-76 9C-93 61-52 108-93 132', null, ink, 5);
      path(c, 'M-76 9C-93 61-52 108-93 132', null, '#fbc576', 3);
      disc(c, -41, -15, 43, null, ink, 13);
      disc(c, -41, -15, 43, null, bronze, 10);
      disc(c, -41, -15, 36, shade(-74, -43, -9, 14, '#64fcff94', '#48aada4f', '#3462c515', '#607af657'), ink, 2);
      path(c, 'M-67-22Q-58-48-35-43', null, '#fff6e2', 4);
      for (let i = 0; i < 8; i++)
        disc(c, -41 + 43 * Math.cos((tau * i) / 8), -15 + 43 * Math.sin((tau * i) / 8), 2, cream, ink, 0.9);
    });
  });
}
