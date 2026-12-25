const glyphs={
 undo:'<path d="M10 6 3.5 12.5 10 19M5 12.5h12c14 0 14 15 1 15h-6"/>',
 redo:'<path d="m22 6 6.5 6.5L22 19m5-6.5H15c-14 0-14 15-1 15h6"/>',
 sound:'<path d="M4 12h5l7-6v20l-7-6H4z" fill="currentColor"/><path d="M21 11q5 5 0 10m4-14q8 9 0 18"/>',
 quiet:'<path d="M4 12h5l7-6v20l-7-6H4z" fill="currentColor"/><path d="m22 13 6 6m0-6-6 6"/>',
 plus:'<path d="M6 16h20M16 6v20"/>',minus:'<path d="M6 16h20"/>',
 close:'<path d="M8 8l16 16M24 8 8 24"/>',
 rotate:'<path d="M26 13a11 11 0 1 0 0 8m0-16v8h-8"/>',
 flip:'<path d="M16 4v24M10 10 3 23h7zM22 10l7 13h-7z" stroke-width="2.5"/>',
 play:'<path d="M7 6c0-3 2-4 5-2l15 9c3 2 3 4 0 6l-15 9q-5 3-5-2z" stroke="none" fill="currentColor"/>',
 stop:'<rect x="5" y="5" width="22" height="22" rx="5" fill="currentColor" stroke="none"/>',
 grid:'<g fill="currentColor" stroke="none">'+[4,18].flatMap(x=>[4,18].map(y=>'<rect width="11" height="11" rx="3" x="'+x+'" y="'+y+'"/>')).join('')+'</g>',
 check:'<path d="m6 16 7 7L26 9" stroke-width="5"/>',
 save:'<path d="M16 3v16m-7-6 7 7 7-7M5 21v6h22v-6"/>',
 trash:'<path d="M5 9h22M12 5h8M8 10l2 17h12l2-17M14 14v8m4-8v8" stroke-width="2.6"/>',
 star:'<g stroke="none"><path d="M14 3Q16-1 18 3l3 6 7 1q5 1 1 5l-5 5 1 7q1 5-4 2l-5-3-6 3q-4 2-3-2l1-7-5-5q-4-4 1-5l7-1z" fill="#fff5c9"/><path d="m16 4 4 7 9 2-6 6 1 9-8-4-8 4 1-9-6-6 9-2z" fill="#ffe569"/><path d="m16 4 4 7 9 2-6 6 1 9-8-4" fill="#ffcd39"/><path d="m16 4-4 7-9 2 10 1z" fill="#fff"/></g>',
 museum:'<g stroke="#135c69" stroke-width="1.9"><path d="M5 12h22v14H5z" fill="#c4e9eb"/><path d="M3 11h26L16 3z" fill="#f9bc34"/><path d="M6 14v9m6-9v9m8-9v9m6-9v9" stroke="white" stroke-width="3"/><path d="M4 13h24M4 24h24M2 28h28" stroke-width="2.6"/><circle cx="16" cy="8" r="1.4" stroke="none" fill="#fff"/></g>',
 scene:'<g stroke-width="1.4" stroke="#173c5e" transform="translate(1,4) rotate(-8 15 13)"><rect x="1" y="0" width="28" height="24" rx="3" fill="white"/><rect x="3" y="2" width="24" height="20" rx="2" fill="#80d7fb" stroke="none"/><circle cx="21" cy="8" r="4" fill="#ffe25b" stroke="#ffa932" stroke-width=".8"/><path d="M3 17 10 7l9 11 4-5 4 4v5H3z" fill="#17ac80" stroke="none"/><path d="m7 11 3-4 4 5-3-1-1 1z" fill="white" stroke="none"/><path d="M3 20q12-7 24-3v5H3z" stroke="none" fill="#a6d83c"/></g>',
 magic:'<g stroke-width="3.8"><path d="M3 19a13 13 0 0 1 26 0" stroke="#ee4963"/><path d="M6 19a10 10 0 0 1 20 0" stroke="#ffab24"/><path d="M9 19a7 7 0 1 1 14 0" stroke="#ffeb4a"/><path d="M12 19a4 4 0 1 1 8 0" stroke="#1fc6af"/><path d="M14 19a2 2 0 1 1 4 0" stroke="#467ae4"/><g fill="#fff" stroke="#245076" stroke-width="1.2"><path d="M3 24a2.7 2.7 0 0 1 0-5 4 4 0 0 1 8 0 2.7 2.7 0 0 1 0 5zM21 24a2.7 2.7 0 0 1 0-5 4 4 0 0 1 8 0 2.7 2.7 0 0 1 0 5z"/></g><path d="m16 22 1.5 3L21 26l-3.5 1.3-1.5 3.3-1.6-3.3L11 26l3.4-1z" fill="#ffce30" stroke="#ec9424" stroke-width=".7"/></g>',
 pencils:'<g stroke-width="1.4" stroke="#213b60">'+['#ff5357','#ffca24','#288ce5'].map((col,i)=>'<g transform="rotate('+((i-1)*20)+' 16 27) translate('+(8+i*4)+' '+(i===1?1:5)+')"><path d="M0 8 4 0l4 8v16q0 2-2 2H2q-2 0-2-2z" fill="'+col+'"/><path d="M.4 8h7M1 21h6M1 11h6" stroke-width="1.2"/><path d="M2.4 13v6" stroke="#fff" opacity=".55"/></g>').join('')+'</g>'
};
export function icon(name){return '<svg aria-hidden="true" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round">'+glyphs[name]+'</svg>'}
export function crayon(col) {
 return '<svg viewBox="0 0 48 126" aria-hidden="true" preserveAspectRatio="none"><g fill="'+col+'"><path d="M6 125V34L15 9Q17 3 21 3H27Q31 3 33 9L42 34V125Z" stroke="#25364a" stroke-opacity=".18" stroke-width="1.6"/><path d="M6 35Q14 23 15 9Q17 3 21 3H27L22 35Z" fill="white" opacity=".16"/><rect x="3" y="31" width="42" height="98" rx="6" stroke="#182e48" stroke-opacity=".13" stroke-width="1.5"/><rect x="3" y="46" width="42" height="68" fill="#fff" opacity=".5"/><path d="M3 49h42v5H3zm0 8h42v2H3zM3 100h42v2H3zm0 5h42v5H3z"/><ellipse cx="24" cy="79" rx="10" ry="15"/><path d="m24 68 2.3 7.6L32 79l-5.7 2.8-2.3 8-2.5-8-5.7-2.8 5.7-3.4z" fill="white" opacity=".82"/><rect x="3" y="31" width="42" height="98" rx="6" fill="url(#wax)"/><rect x="8" y="34" width="4" height="9" rx="2" fill="white" opacity=".46"/></g></svg>'
}
