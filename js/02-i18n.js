/* 02-i18n.js – kaikki pelin tekstit englanniksi ja suomeksi.
   Uusi teksti: lisää sama avain molempiin kieliin ja käytä t('avain').
   {n} ja {c} ovat paikkoja, jotka t() täyttää: t('tFound', { n: 'Matti' }) */

const I18N = {
 en: {
  // lataus ja painikkeet
  loading:'Loading Daddy Chameleon…', paintBtn:'🎨 Paint', jumpBtn:'⬆ Jump', gLow:'Fast', gHigh:'Pretty ✨',
  // maalauspaneeli
  pick:'💧 Pick from world', fill:'Fill all', undo:'Undo', done:'Done', brush:'Brush', squash:'Squash',
  paintNote:'Drag on Daddy to paint · drag elsewhere to turn · tap 💧 then tap the world to copy a colour',
  // päävalikko
  tagline:'Paint yourself to match the room. Seekers have to spot you before the clock runs out.', nickname:'Your nickname', nickPh:'Big Dad', codePh:'CODE',
  room:'Room',
  create:'Create game & invite', join:'Join', solo:'Practice alone', credit:'Game made by Korpi Creations-Finhenkka',
  mpRoom:'Online play is ready. Create a game and send the code to friends.', mpPeer:'Everyone opens this same web address and joins with the code.', mpNone:'Online play isn’t available here. Practice mode works anywhere.',
  // aula
  lobby:'Game lobby', gameCode:'Game code', copyInvite:'Copy invite', lobHelpPeer:'Others open this same web address on their phone and type the code (or open the invite link).',
  lobHelpRoom:'Friends open this same Daddy Chameleon link and type the code. In Claude, Share → Copy link includes the code.',
  hideTime:'Hiding time', seekTime:'Seeking time', start:'Start round ({n} players)', need2:'Need at least 2 players', waitHost:'Waiting for the host to start…', walk:'Walk around', leave:'Leave',
  host:'host', you:'(you)', youSeeker:'You are a SEEKER', noPeek:'Hiders are painting themselves… no peeking!',
  // tulokset
  win:'You win! 🏆', lose:'You lose 😅', seekersWon:'The seekers found every Daddy.', hidersWon:'Some Daddies stayed hidden until the end.', backLobby:'Back to lobby', backLobbyWait:'Back to lobby (host decides)',
  stSeeker:'seeker', stFound:'found', stHidden:'stayed hidden ✨',
  // HUD
  ph_solo:'Practice', ph_lobby:'Lobby', ph_hide:'Hiding', ph_seek:'Seeking', ph_end:'Round over', hiddenN:'{n} hidden',
  rSeeker:'Seeker 👀', rFound:'Found 👻', rHider:'Hider 🎨',
  hSeek:'Move with the left side · tap a hidden Daddy to catch them', hFreeze:'Stay still! You can look around with the right side', hCaught:'You were found, so you can watch the rest', hBase:'Left side: move · Right side: look · ⬆ jump (Space) · 🎨 to paint',
  camo:'Camouflage', c4:'nearly invisible', c3:'pretty sneaky', c2:'a bit obvious', c1:'very obvious',
  // ilmoitukset
  tCopied:'Colour copied 💧', tDrop:'Tap anything to copy its colour', tSeekNoPaint:'Seekers can’t paint', tPaintOver:'Painting is over — stay still!', tEyes:'Eyes need a second…',
  tFound:'Found {n}! 🎯', tNothing:'Nothing there… just furniture', tHide:'HIDE! Paint yourself to match the room 🎨', tGo:'GO! Tap on hidden Daddies 👀', tFreeze:'Freeze! Seekers are coming…',
  tConnecting:'Connecting…', tNoJoin:'Could not join that game', tNoGame:'No game with that code. Check the code and that the host is still in the lobby.', tHostLeft:'The host left the game',
  tInvite:'Invite copied, paste it to the others', tCopyBlocked:'Copy blocked, just tell them the code: {c}', tType4:'Type the 4-letter game code', tPractice:'Paint yourself to match something, then check your camouflage meter',
  tOffline:'Online play isn’t available here. Starting practice.', tLost:'Connection lost', invite:'Play Daddy Chameleon with me! Code: {c}', defNick:'Daddy', aDaddy:'a Daddy'
 },
 fi: {
  loading:'Ladataan Daddy Chameleonia…', paintBtn:'🎨 Maalaa', jumpBtn:'⬆ Hyppää', gLow:'Nopea', gHigh:'Kaunis ✨',
  pick:'💧 Poimi väri', fill:'Täytä kaikki', undo:'Kumoa', done:'Valmis', brush:'Sivellin', squash:'Litistä',
  paintNote:'Vedä isin päällä maalataksesi · vedä muualla kääntääksesi · napauta 💧 ja sitten jotain kohtaa kopioidaksesi värin',
  tagline:'Maalaa itsesi huoneen näköiseksi. Etsijöiden pitää bongata sinut ennen kuin aika loppuu.', nickname:'Nimimerkkisi', nickPh:'Iso-Isi', codePh:'KOODI',
  room:'Huone',
  create:'Luo peli ja kutsu', join:'Liity', solo:'Harjoittele yksin', credit:'Pelin on tehnyt Korpi Creations-Finhenkka',
  mpRoom:'Nettipeli on valmis. Luo peli ja lähetä koodi kavereille.', mpPeer:'Kaikki avaavat tämän saman nettiosoitteen ja liittyvät koodilla.', mpNone:'Nettipeli ei toimi täällä. Harjoittelu toimii aina.',
  lobby:'Peliaula', gameCode:'Pelikoodi', copyInvite:'Kopioi kutsu', lobHelpPeer:'Muut avaavat saman nettiosoitteen puhelimellaan ja kirjoittavat koodin (tai avaavat kutsulinkin).',
  lobHelpRoom:'Kaverit avaavat saman Daddy Chameleon -linkin ja kirjoittavat koodin. Claudessa Jaa → Kopioi linkki sisältää koodin.',
  hideTime:'Piiloutumisaika', seekTime:'Etsintäaika', start:'Aloita kierros ({n} pelaajaa)', need2:'Tarvitaan vähintään 2 pelaajaa', waitHost:'Odotetaan, että pelin luoja aloittaa…', walk:'Kävele', leave:'Poistu',
  host:'luoja', you:'(sinä)', youSeeker:'Olet ETSIJÄ', noPeek:'Piiloutujat maalaavat itseään… ei saa kurkkia!',
  win:'Voitit! 🏆', lose:'Hävisit 😅', seekersWon:'Etsijät löysivät kaikki isit.', hidersWon:'Osa isistä pysyi piilossa loppuun asti.', backLobby:'Takaisin aulaan', backLobbyWait:'Takaisin aulaan (luoja päättää)',
  stSeeker:'etsijä', stFound:'löydetty', stHidden:'pysyi piilossa ✨',
  ph_solo:'Harjoitus', ph_lobby:'Aula', ph_hide:'Piiloutuminen', ph_seek:'Etsintä', ph_end:'Kierros ohi', hiddenN:'{n} piilossa',
  rSeeker:'Etsijä 👀', rFound:'Löydetty 👻', rHider:'Piiloutuja 🎨',
  hSeek:'Liiku vasemmalla puolella · napauta piiloutunutta isiä napataksesi hänet', hFreeze:'Pysy paikallasi! Voit katsella ympärillesi oikealla puolella', hCaught:'Sinut löydettiin, voit katsoa loppuun', hBase:'Vasen puoli: liiku · Oikea puoli: katso · ⬆ hyppää (välilyönti) · 🎨 maalaa',
  camo:'Naamiointi', c4:'lähes näkymätön', c3:'aika ovela', c2:'vähän näkyvä', c1:'tosi näkyvä',
  tCopied:'Väri kopioitu 💧', tDrop:'Napauta mitä tahansa kopioidaksesi sen värin', tSeekNoPaint:'Etsijät eivät voi maalata', tPaintOver:'Maalausaika on ohi — pysy paikallasi!', tEyes:'Silmät tarvitsevat hetken…',
  tFound:'Löysit: {n}! 🎯', tNothing:'Ei mitään… pelkkiä huonekaluja', tHide:'PIILOUDU! Maalaa itsesi huoneen näköiseksi 🎨', tGo:'NYT! Napauta piiloutuneita isejä 👀', tFreeze:'Jähmety! Etsijät tulevat…',
  tConnecting:'Yhdistetään…', tNoJoin:'Peliin ei voitu liittyä', tNoGame:'Tällä koodilla ei löytynyt peliä. Tarkista koodi ja että luoja on vielä aulassa.', tHostLeft:'Pelin luoja poistui pelistä',
  tInvite:'Kutsu kopioitu, liitä se muille', tCopyBlocked:'Kopiointi estetty, kerro koodi: {c}', tType4:'Kirjoita 4-merkkinen pelikoodi', tPractice:'Maalaa itsesi jonkin näköiseksi ja katso naamiomittaria',
  tOffline:'Nettipeli ei toimi täällä. Aloitetaan harjoitus.', tLost:'Yhteys katkesi', invite:'Pelataan Daddy Chameleonia! Koodi: {c}', defNick:'Isi', aDaddy:'isi'
 }
};

// Kieli: tallennettu valinta, muuten puhelimen kieli (suomi tai englanti)
let LANG = (() => {
  const s = store.get('lang');
  if (s === 'fi' || s === 'en') return s;
  return /^fi\b/i.test(navigator.language || '') ? 'fi' : 'en';
})();

// Hakee tekstin nykyisellä kielellä ja täyttää {paikat}
function t(k, v){
  let s = (I18N[LANG] && I18N[LANG][k]) || I18N.en[k] || k;
  if (v) for (const n in v) s = s.split('{' + n + '}').join(String(v[n]));
  return s;
}

// Päivittää kaikki ruudulla näkyvät tekstit valitulle kielelle.
// typeof-tarkistukset: tämä tiedosto latautuu ennen niitä, joiden funktioita kutsutaan.
function applyLang(){
  document.documentElement.lang = LANG;
  document.querySelectorAll('[data-i18n]').forEach(el => el.textContent = t(el.dataset.i18n));
  $('nick').placeholder = t('nickPh'); $('code').placeholder = t('codePh');
  $('lEn').classList.toggle('on', LANG === 'en'); $('lFi').classList.toggle('on', LANG === 'fi');
  if (typeof mpNote === 'function') mpNote();
  if (typeof hud === 'function') hud();
  if (typeof renderLobby === 'function') renderLobby();
  if (typeof renderRoomPickers === 'function') renderRoomPickers();
}
