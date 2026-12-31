/* De tekeningen bij de standjeskaarten, in goud. Alleen een plek of een voorwerp, nooit mensen.
   Gebruikt door samen.js en kaarten.js. Een nieuwe tekening komt ook in KAART_TEKENINGEN in api/kaartenbeheer.php. */
window.LAS_PLEK = {
  stoel: '<path d="M76 62C70 6 130 6 124 62M86 62C82 22 118 22 114 62M100 20v42"/><ellipse cx="100" cy="66" rx="29" ry="7.5"/><path d="M73 69 66 108M127 69l7 39M84 73l-2 25M116 73l2 25"/><path d="M70 88c18 7 42 7 60 0" class="dun"/>',
  bed: '<path d="M34 104V28c0-7 9-11 17-11h98c8 0 17 4 17 11v76"/><path d="M34 62c0-6 5-9 11-9h110c6 0 11 3 11 9M28 104V72c0-6 4-9 9-9h126c5 0 9 3 9 9v32M28 92h144"/><path d="M52 53c-3-14 2-17 20-17s24 3 21 17M107 53c-3-14 3-17 21-17s23 3 20 17"/><path d="M28 78c30 9 46-5 72 2s46 4 72-3M58 80v12M118 82v10M146 80v12" class="dun"/>',
  spiegel: '<ellipse cx="100" cy="50" rx="27" ry="42"/><ellipse cx="100" cy="50" rx="22" ry="37" class="dun"/><path d="M66 34v64M134 34v64M66 52h7M134 52h-7M66 98l-12 10M66 98l10 10M134 98l12 10M134 98l-10 10M66 98h68"/><path d="M89 40l14-17M89 54l22-27" class="dun"/><circle cx="66" cy="31" r="3"/><circle cx="134" cy="31" r="3"/>',
  trap: '<path d="M30 106h30V90h28V74h28V58h28V42h26v64H30"/><path d="M24 74 152 4M24 74v32M74 90V47M102 74V32M130 58V16"/><path d="M24 74a4 4 0 1 0-6-4M152 4c6-3 11 0 10 5"/><path d="M60 95h28M88 79h28M116 63h28M144 47h26" class="dun"/>',
  haard: '<path d="M44 18h112M50 18v8h100v-8M56 26v62M144 26v62M50 88h22V54c0-10 12-16 28-16s28 6 28 16v34h22"/><path d="M100 50c4 9 14 14 12 25-1 8-6 12-12 12s-12-5-12-12c0-6 4-8 5-14 3 2 4 4 4 7 3-5 4-11 3-18Z"/><path d="M84 88h32" /><ellipse cx="100" cy="101" rx="62" ry="8"/><path d="M52 101c20 6 76 6 96 0" class="dun"/>',
  kussen: '<path d="M52 98c-7-2-6-24 0-26 22-4 58-4 78 0 7 2 7 24 0 26-20 4-56 4-78 0Z"/><path d="M58 72c-6-3-5-19 2-21 18-4 44-4 62 0 7 2 7 18 1 21"/><path d="M62 82c8 4 12 4 16 9M120 80c-6 4-9 6-10 11M68 58c6 2 9 4 11 8" class="dun"/><path d="M150 40l8-26h18l8 26ZM167 40v36M156 78h22M144 84h46M150 84v22M184 84v22"/><path d="M143 46l-8 8M191 46l8 8M167 46" class="dun"/>',
  bank: '<path d="M42 62V40c0-9 6-15 16-15h84c10 0 16 6 16 15v22M100 26v36"/><path d="M28 94V60c0-14 22-14 22 0v12h100V60c0-14 22-14 22 0v34ZM40 94v10M160 94v10"/><path d="M50 84h100M100 72v12" class="dun"/>',
  tafel: '<path d="M28 48 48 34h104l20 14ZM28 48v8h144v-8M38 56v50M162 56v50M56 56v34M144 56v34"/><path d="M92 40c0-4 16-4 16 0M100 37V20M96 20h8M100 20c-5-6 0-9 0-13 1 4 5 7 0 13" class="dun"/>',
  douche: '<path d="M62 106V20c0-10 8-14 18-14s18 5 18 14v6M80 34c0-11 36-11 36 0Z"/><path d="M84 44v8M98 44v8M112 44v8M88 60v8M108 60v8M84 76v8M98 76v8M112 76v8" class="dun"/><path d="M50 106h94M56 70h12M62 64v12M128 106c0-6 10-6 10 0"/>',
  raam: '<path d="M62 12h76v84H62ZM100 12v84M62 52h76M52 96h96v7H52Z"/><path d="M62 8c-6 30-4 52-22 80V8ZM138 8c6 30 4 52 22 80V8ZM32 8h136"/><path d="M120 24a9 9 0 1 0 8 13 8 8 0 0 1-8-13" class="dun"/>',
  kaars: '<path d="M84 98V50c0-5 32-5 32 0v48M84 50c0 5 32 5 32 0M100 50v-7"/><path d="M100 43c-12-10-2-18 0-29 3 11 12 19 0 29Z"/><path d="M62 98c0-6 76-6 76 0 0 12-76 12-76 0Z"/><path d="M106 55c0 8 5 6 5 14M72 30l-8-5M128 30l8-5M70 44h-9M130 44h9" class="dun"/>'
};
/* De tekeningen voor de andere kaarten in de kaartendoos. */
window.LAS_BEELD = {
 glas:'<path d="M78 14h44c4 26 0 46-22 46S74 40 78 14ZM100 60v34M80 98c6-5 34-5 40 0Z"/><path d="M77 34c14 5 31-5 46 0M88 22c-1 8-1 14 1 20" class="dun"/>',
 brief:'<path d="M46 30h108v66H46Z"/><path d="m46 30 54 40 54-40"/><path d="M100 90c-13-9-15-17-10-22 4-4 8-2 10 2 2-4 6-6 10-2 5 5 3 13-10 22Z" fill="#1b4a36"/><path d="m46 96 34-32M154 96l-34-32" class="dun"/>',
 olie:'<path d="M88 16h24v12H88ZM92 28v10c-14 6-20 14-20 26v30c0 5 3 8 8 8h40c5 0 8-3 8-8V64c0-12-6-20-20-26V28"/><path d="M72 66c18 7 38-5 56 1"/><path d="M146 44c-7 10-9 13-9 18a9 9 0 0 0 18 0c0-5-2-8-9-18Z"/><path d="M82 76v14M54 60c-4 6-5 8-5 11a5 5 0 0 0 10 0c0-3-1-5-5-11Z" class="dun"/>',
 praat:'<path d="M42 20h76c5 0 8 3 8 8v30c0 5-3 8-8 8H74L56 82V66H42c-5 0-8-3-8-8V28c0-5 3-8 8-8Z"/><path d="M138 42h20c5 0 8 3 8 8v28c0 5-3 8-8 8h-8v14L134 86h-24c-5 0-8-3-8-8"/><path d="M50 36h58M50 48h38" class="dun"/>',
 doen:'<path d="M62 104V62c-10-6-19-12-24-20 5-6 14-2 24 5V24c0-9 12-9 12 0v26V14c0-9 13-9 13 0v36V18c0-9 12-9 12 0v36V30c0-8 11-8 11 0v44c0 12-4 20-10 30Z"/><path d="M130 44c10-12 24-6 24 6 0 14-16 22-24 30-8-8-24-16-24-30M140 20l4-9M158 28l8-6M164 44h10" class="dun"/>'
};
