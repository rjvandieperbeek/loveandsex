/* waar de beelden staan */
export const avonden={sophie:['cafe','gracht','vinyl'],romy:['kaart','munt','sleutel'],malik:['zaal','regen'],amara:['lift','atelier'],ravi:['karaoke','backstage'],yuna:['ramen','studio'],mateo:['boot','werkplaats'],samira:['jazz','tafel']};
export const url=n=>n.startsWith('ruimte-')?`images/avond/${n.slice(7)}-ruimte.webp`:n.startsWith('mens-')?`thuis/telefoon/${n.slice(5)}.webp`:n.startsWith('avond-')?`images/galerij/${n.slice(6)}-1086.webp`:`thuis/theater/${n}.webp`;
