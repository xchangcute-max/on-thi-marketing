/* Hàng trên kệ: mỗi chương là một món có hình dáng riêng. */
const PACK = {
  8: `<svg viewBox="0 0 150 170" aria-hidden="true">
<path d="M22 46 42 26h88l-20 20z" fill="#ffd3e3"/><path d="M110 46 130 26v124l-20 20z" fill="#d94d86"/>
<path d="M22 46h88v124H22z" fill="#fff"/><path d="M58 46 78 26h12L70 46v20l-6-6-6 6z" fill="#ffdd3c"/>
<text x="66" y="93" text-anchor="middle" font-size="29" fill="#5a1236">8</text>
<rect x="35" y="102" width="62" height="56" rx="6" fill="#ffd3e3"/><rect x="45" y="111" width="42" height="38" rx="5" fill="#ff9ec2"/><rect x="56" y="121" width="20" height="18" rx="4" fill="#5a1236"/></svg>`,
  10: `<svg viewBox="0 0 150 170" aria-hidden="true">
<path d="M24 54v99c0 9 21 17 48 17s48-8 48-17V54z" fill="#d94d86"/>
<path d="M24 74v64c0 9 21 17 48 17s48-8 48-17V74c0 9-21 17-48 17s-48-8-48-17z" fill="#fff"/>
<ellipse cx="72" cy="54" rx="48" ry="17" fill="#ffd3e3"/><ellipse cx="72" cy="54" rx="38" ry="12" fill="#ffb9d3"/>
<path d="M60 54a12 5 0 1 1 24 0c0 3-4 5-12 5" fill="none" stroke="#5a1236" stroke-width="4" stroke-linecap="round"/>
<text x="62" y="134" text-anchor="middle" font-size="34" fill="#5a1236">10</text>
<path d="M104 58c10 4 16 14 17 26" fill="none" stroke="#5a1236" stroke-width="2.5"/>
<path d="M107 84h28l9 11v43a4 4 0 0 1-4 4h-38a4 4 0 0 1-4-4V95z" fill="#ffdd3c"/><circle cx="121" cy="95" r="4.5" fill="#5a1236"/>
<text x="121" y="131" text-anchor="middle" font-size="27" fill="#5a1236">$</text></svg>`,
  12: `<svg viewBox="0 0 150 170" aria-hidden="true">
<path d="M8 88 28 64h116l-20 24z" fill="#ffe98a"/><path d="M124 88l20-24v82l-20 24z" fill="#e3b21c"/><path d="M8 88h116v82H8z" fill="#ffdd3c"/>
<path d="M56 88 76 64h18L74 88v24H56z" fill="#5a1236"/>
<text x="31" y="157" text-anchor="middle" font-size="31" fill="#5a1236">12</text>
<path d="M84 160v-20h-7l12-15 12 15h-7v20zM104 160v-20h-7l12-15 12 15h-7v20z" fill="#5a1236"/></svg>`,
  14: `<svg viewBox="0 0 150 170" aria-hidden="true">
<path d="M58 22h34v22c0 10 24 16 24 38v76a12 12 0 0 1-12 12H46a12 12 0 0 1-12-12V82c0-22 24-28 24-38z" fill="#d94d86"/>
<rect x="53" y="6" width="44" height="22" rx="4" fill="#5a1236"/><path d="M34 88h82v62H34z" fill="#fff"/>
<text x="75" y="76" text-anchor="middle" font-size="25" fill="#fff">14</text>
<path d="M50 112h12l26-14v42l-26-14H50a4 4 0 0 1-4-4v-6a4 4 0 0 1 4-4z" fill="#5a1236"/><path d="M58 127h10l4 14h-9z" fill="#5a1236"/>
<path d="M95 107l9-6M97 119h11M95 131l9 6" stroke="#ff9ec2" stroke-width="4.5" stroke-linecap="round"/></svg>`,
  15: `<svg viewBox="0 0 150 170" aria-hidden="true">
<path d="M74 60 48 22M76 60l28-42" stroke="#5a1236" stroke-width="4" stroke-linecap="round"/><circle cx="48" cy="21" r="5.5" fill="#ffdd3c"/><circle cx="104" cy="17" r="5.5" fill="#ffdd3c"/>
<path d="M32 158l-7 12M118 158l7 12" stroke="#5a1236" stroke-width="7" stroke-linecap="round"/>
<rect x="6" y="58" width="138" height="104" rx="14" fill="#5a1236"/><rect x="17" y="70" width="92" height="80" rx="11" fill="#fff"/>
<text x="63" y="122" text-anchor="middle" font-size="36" fill="#d94d86">15</text>
<circle cx="126" cy="84" r="8" fill="#ffdd3c"/><circle cx="126" cy="106" r="8" fill="#ff9ec2"/><path d="M118 126h16M118 134h16M118 142h16" stroke="#ff9ec2" stroke-width="3" stroke-linecap="round"/></svg>`,
  c: `<svg viewBox="0 0 150 170" aria-hidden="true">
<path d="M18 28h26v142H18z" fill="#5a1236"/><path d="M44 28h88v142H44z" fill="#d94d86"/><path d="M132 34v130" stroke="#fff" stroke-width="5"/>
<circle cx="31" cy="144" r="8" fill="#ff9ec2"/><path d="M24 46h14v62H24z" fill="#fff"/>
<path d="M57 46h62v70H57z" fill="#fff"/><text x="88" y="76" text-anchor="middle" font-size="19" fill="#5a1236">Case</text>
<path d="M66 89h44M66 100h30" stroke="#ff9ec2" stroke-width="5" stroke-linecap="round"/>
<path d="M104 142l17 17" stroke="#5a1236" stroke-width="9" stroke-linecap="round"/><circle cx="91" cy="130" r="17" fill="#ffdd3c" stroke="#5a1236" stroke-width="6"/></svg>`
};
const ICON = {
  home: '<path d="M4 11 12 4l8 7v9h-5v-6H9v6H4z"/>',
  notes: '<path d="M12 6c-3-2-6-2-9-1v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1zM12 6v14"/>',
  mcq: '<path d="M4 6l2 2 3-4M4 17l2 2 3-4M13 6h8M13 17h8"/>',
  case: '<path d="M3 8h18v12H3zM9 8V5h6v3M3 13h18"/>',
  exam: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/>'
};
