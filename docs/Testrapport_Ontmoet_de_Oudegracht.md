# Testrapport – Ontmoet de Oudegracht

**Project:** interactieve webapplicatie + CMS voor de tentoonstelling ‘Ontmoet de Oudegracht’
**Opdrachtgever:** Het Utrechts Archief (HUA), Ellen Blom
**Opgesteld door:** De Werfwebbers – Levi Bhargava & Sem Stil
**Datum testronde:** 1 december 2026
**Versie applicatie:** commit `9fdd3cb` en later (zie Git-log)

---

## 1. Samenvatting

| Onderdeel | Resultaat |
|---|---|
| Testgevallen uit het technisch ontwerp (T01–T20) | **19 geslaagd**, 1 verkort uitgevoerd (T20, duurtest) |
| Extra tests (nieuwe functies, N1–N8) | **8 van 8 geslaagd** |
| Lighthouse toegankelijkheid | **100** (eis: 95 of hoger) |
| Lighthouse prestaties / best practices | 93 / 96 |
| Beveiliging CMS | alle tests geslaagd na twee verbeteringen (zie §6) |
| Duurtest (20 minuten, automatische lus) | geen fouten, geen vastlopers, geheugen stabiel |
| Gevonden en opgeloste problemen | 10 (zie §8) |

**Conclusie:** de applicatie en het CMS doen wat de debriefing en het technisch ontwerp vragen. Wat nog openstaat staat in §9: vooral tests die een echt digibord, andere browsers, een screenreader of echte testpersonen nodig hebben.

---

## 2. Testomgeving

| | |
|---|---|
| Server | Docker: PHP 8.2 (Apache 2.4) + MySQL 8.0, lokaal op `http://localhost:8088` |
| Browser | Chromium 158 (Brave, headless), aangestuurd met Puppeteer 22 |
| Schermformaten | 1920×1080 (digibord Full HD), 820×1180 (tablet staand) |
| Toegankelijkheid | Lighthouse 12.2.1, contrastberekening volgens WCAG 2.1 |
| Inhoud | 8 locaties en 17 archiefbeelden uit ‘Bronmateriaal en info’ van HUA, film uit 1929 (3:03) |

Tests zijn zoveel mogelijk **geautomatiseerd** uitgevoerd: een script bootst een bezoeker na (tikken, slepen, toetsenbord) en controleert de toestand van de film, de kaart en de pop-ups. Voor CMS-tests is telkens een tijdelijk testaccount aangemaakt en daarna verwijderd; testdata is na afloop opgeruimd.

---

## 3. Testgevallen uit het technisch ontwerp

| # | Testgeval | Verwacht resultaat | Resultaat | Status |
|---|---|---|---|---|
| T01 | Applicatie openen zonder interactie | Startscherm trekt de aandacht | Na de opstartkeuze ‘Zelf varen’ verschijnt het startscherm met mozaïek. **Gewijzigde eis** (opdrachtgever/team): de film staat stil tot ‘Ga varen’. | ✅ |
| T02 | Eerste tik op het scherm | Introductie verschijnt, weg te klikken | Intro-pop-up open; sluit met ‘Ga varen’, dat de film start | ✅ |
| T03 | Video afspelen | Boot beweegt soepel mee | Film speelt, boot verschuift over de route | ✅ |
| T04 | Video bereikt starttijd van een punt | Infopaneel, punt licht op, geluid | Film pauzeert op 12,4 s bij Gaardbrug; kaartje met tekst (272 tekens) en 2 archiefbeelden; punt rood op de kaart; geluidseffect via Web Audio | ✅ |
| T05 | Tik op een punt op de kaart | Video springt naar dat punt | Film naar 95,1 s, kaartje ‘Maartensbrug’ | ✅ |
| T06 | Tijdlijn verslepen / tikken | Video en kaart synchroon | Film naar 155,5 s; status ‘Kalisbrug’; boot en punten bijgewerkt | ✅ |
| T07 | Taal wisselen naar Engels | Alles in het Engels | Knop **English / Nederlands** in de bovenbalk en op het startscherm. Alle knoppen, de kaart, de stops, de intro, het eindscherm en het colofon wisselen mee. Na de idle-tijd gaat de taal terug naar Nederlands. Geen JavaScript-fouten. De Engelse teksten moet HUA nog nalezen. | ✅ |
| T08 | Knop ‘Over’ | Colofon verschijnt | Colofon met makers en bronnen (HUA, PDOK) | ✅ |
| T09 | 90 seconden niets doen | Terug naar startscherm, alles gereset | Na 90 s startscherm, film op 0, geluid weer aan | ✅ |
| T10 | Internet uit, applicatie herladen | Werkt met gecachte inhoud | Webserver echt uitgezet: app laadt, film springt naar Maartensbrug, foto en 30 kaarttegels laden, film speelt verder | ✅ |
| T11 | Fout wachtwoord (6×) | Foutmelding, blokkade na 5 | Poging 1–4: ‘klopt niet’; poging 5: geblokkeerd voor 15 minuten; poging 6: ‘tijdelijk geblokkeerd’ | ✅ |
| T12 | Nieuw punt aanmaken en publiceren | Verschijnt in de app | Punt aangemaakt en direct in de API/app; daarna verwijderd | ✅ |
| T13 | Eindtijd vóór begintijd | Foutmelding, niet opgeslagen | ‘De eindtijd moet na de begintijd liggen.’ | ✅ |
| T14 | .php-bestand of 20 MB uploaden | Geweigerd met duidelijke melding | .php: ‘Alleen JPG-, PNG- en WebP-afbeeldingen zijn toegestaan.’ 20 MB: ‘Het bestand is te groot. Het maximum is 5 MB.’ (na verbetering, zie §8) | ✅ |
| T15 | `<script>alert(1)</script>` als titel | Letterlijk getoond, niet uitgevoerd | In het CMS geëscaped (`&lt;script&gt;`), in de app via `textContent` | ✅ |
| T16 | CMS-pagina zonder inloggen | Doorsturen naar login | 302 naar `login.php` | ✅ |
| T17 | Alleen toetsenbord | Alles bereikbaar, focus zichtbaar | Opstartkeuze, intro en afspelen met Enter; Tab: logo → Geluid → Over → kaart → punt 1–8 → Varen/Pauze → tijdlijn; duidelijke blauwe focusrand | ✅ |
| T18 | Lighthouse toegankelijkheid | 95 of hoger, geen contrastfouten | **100** (na verbetering van één contrast, zie §8) | ✅ |
| T19 | Tablet staand | Gestapeld, bruikbaar | Film boven kaart, geen horizontale scroll (820 px) | ✅ |
| T20 | 8 uur in kioskmodus | Geen crashes of geheugengroei | **Verkort uitgevoerd: 20 minuten** (zie §7): geen fouten, geheugen stabiel. 8 uur op het echte digibord nog uitvoeren. | ⚠️ |

---

## 4. Extra tests (functies die later zijn toegevoegd)

| # | Test | Resultaat | Status |
|---|---|---|---|
| N1 | Opstartscherm met keuze | ‘Automatisch varen’ en ‘Zelf varen’ zichtbaar bij het opstarten | ✅ |
| N2 | Zelf varen: boot wacht bij een stop | Geen aftelbalk; wacht op ‘Verder varen’ | ✅ |
| N3 | Geluid uit te zetten (WCAG 1.4.2) | Knop wisselt naar ‘Geluid uit’ | ✅ |
| N4 | Automatisch varen start direct | Film speelt zonder startscherm | ✅ |
| N5 | Automatisch: aftellen bij een stop | Aftelbalk en ‘Blijf hier’ zichtbaar, na 20 s verder | ✅ |
| N6 | ‘Blijf hier’ stopt het aftellen (WCAG 2.2.1) | Aftellen gestopt, film blijft staan | ✅ |
| N7 | Automatisch: lus na de laatste stop | Na stop 8 terug naar het begin, speelt door | ✅ |
| N8 | Geen JavaScript-fouten | Console schoon tijdens alle tests | ✅ |
| – | Video bij ver vooruit springen (eerste bezoek) | Geen netwerkfout meer (zie §8) | ✅ |
| – | Archiefbeeld van 3,4 MB uploaden | ‘De archiefbron is toegevoegd.’ (zie §8) | ✅ |
| – | CMS: volgorde van bronnen, ijkpunt verslepen, videovoorbeeld op tijd van het punt | Werkt; testwijzigingen teruggezet | ✅ |
| – | XAMPP-installatie in een submap | App, API, beelden en CMS-login werken (gesimuleerd) | ✅ |

---

## 5. Toegankelijkheid (WCAG 2.1 AA)

| Criterium | Hoe getest | Resultaat |
|---|---|---|
| 1.1.1 Niet-tekstuele content | Alle archiefbeelden hebben een alt-tekst (verplicht in het CMS); decoratie `aria-hidden` | ✅ |
| 1.4.2 Geluidsbediening | Zichtbare knop ‘Geluid aan/uit’ | ✅ |
| 1.4.3 Contrast | Lighthouse + eigen berekening: tekst #333 op #f6f6f6 11,7:1; HUA-rood op wit 4,87:1; HUA-groen op wit 5,86:1 | ✅ |
| 2.1.1 Toetsenbord | Alle functies met Tab en Enter (T17) | ✅ |
| 2.2.1 Timing aanpasbaar | Automatisch doorvaren is te stoppen met ‘Blijf hier’; keuze ‘Zelf varen’ zonder tijdslimiet | ✅ |
| 2.3.3 / bewegingen | Animaties uit bij `prefers-reduced-motion` | ✅ |
| 2.4.7 Focus zichtbaar | Duidelijke focusrand (4 px) | ✅ |
| 2.5.5 Aanraakdoelen | Knoppen minimaal 64×64 px op het digibord, kaartpunten 44×44 px | ✅ |
| 2.5.3 Label in naam | Knoppen hebben zichtbare tekst (‘Varen’, ‘Geluid aan’, ‘Over’) als toegankelijke naam | ✅ |
| 4.1.3 Statusberichten | Nieuwe stop wordt voorgelezen via een `aria-live`-regio | ✅ |
| Screenreader (NVDA/VoiceOver) | **Nog niet uitgevoerd** | ⏳ |

**Lighthouse:** toegankelijkheid 100, prestaties 93, best practices 96.

---

## 6. Beveiliging CMS

| Test | Resultaat |
|---|---|
| Wachtwoorden | Opgeslagen met `password_hash()`, minimaal 12 tekens |
| Brute force | Blokkade na 5 mislukte pogingen (T11) |
| CSRF | Formulier zonder geldig token geeft 400 |
| SQL-injectie | Alle queries via PDO prepared statements (code-review) |
| XSS | Uitvoer geëscaped in CMS, `textContent` in de app (T15) |
| Uploads | Type gecontroleerd op inhoud (finfo), max. 5 MB, willekeurige bestandsnaam; PHP in `/uploads` geeft 403 |
| Sessiecookie | `HttpOnly`, `SameSite=Strict`, pad beperkt tot het CMS |
| Headers | `Content-Security-Policy` (alleen eigen bronnen), `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff` |
| Foutmeldingen | Na verbetering niet meer zichtbaar voor bezoekers (zie §8) |

---

## 7. Duurtest (verkort)

Automatische modus, 20 minuten, meting elke 30 seconden.

| | Resultaat |
|---|---|
| Volledige lussen | 3 |
| Keren vastgelopen | 0 |
| JavaScript-fouten | 0 |
| Geheugen (JS-heap) | 2,1 – 2,3 MB, geen groei |
| DOM-elementen | 602 – 609, stabiel |
| Event listeners | 178 – 181, stabiel |

Er zijn geen aanwijzingen voor een geheugenlek. De volledige duurtest van 8 uur (T20) moet nog op het digibord zelf draaien.

---

## 8. Gevonden en opgeloste problemen

| # | Probleem | Oorzaak | Oplossing |
|---|---|---|---|
| 1 | Video liep vast bij ver vooruit springen (eerste bezoek) | Service Worker mengde stukjes video uit cache en netwerk; Chrome weigert dat | Video niet meer via de Service Worker; volledige film wordt gecachet en als geheel afgespeeld; automatisch herstel bij een fout |
| 2 | Film pauzeerde niet bij tikken op een stop | Na het pauzeren werd direct weer ‘afspelen’ gestart | Naar een stop varen pauzeert en toont het kaartje |
| 3 | Oude versie bleef zichtbaar na een update | Browser cachte JavaScript | `Cache-Control: no-cache` voor html/js/css |
| 4 | Kaart geblokkeerd (‘Access blocked’) | OpenStreetMap-tegelservers zijn niet voor kioskgebruik | Eigen luchtfoto van PDOK, lokaal opgeslagen |
| 5 | Inloggen in CMS werkte niet in XAMPP-submap | Sessiecookie op vast pad `/cms/` | Cookiepad volgt de map van de applicatie |
| 6 | Uploadlimiet 2 MB terwijl het CMS 5 MB belooft | Standaard PHP-instelling | `upload_max_filesize 6M` in `.htaccess` |
| 7 | PHP-waarschuwingen zichtbaar voor gebruikers | `display_errors` stond aan | Uit in `.htaccess`, fouten alleen in het log |
| 8 | Upload van 20 MB gaf geen duidelijke melding | PHP gooit het hele formulier weg | Melding ‘Het bestand is te groot’ (server) en waarschuwing vóór het uploaden (browser) |
| 9 | Contrast 4,48:1 op de knop ‘Automatisch varen’ | Witroze tekst op rood | Puur wit (4,87:1) |
| 10 | Kaart had geen naam voor screenreaders | Leaflet-kaart zonder label | `aria-label` op de kaart |

---

## 9. Nog te testen en open punten

| Punt | Waarom nog open | Wie / wanneer |
|---|---|---|
| Usability-test met minstens 3 testpersonen van verschillende leeftijden (PvA) | Vraagt echte testpersonen | Samen, vóór 4 december |
| Test op het echte digibord (touch, schaal, geluid) | Geen digibord beschikbaar in deze testronde | Op school of bij HUA |
| Firefox, Safari, Edge | Alleen Chromium geautomatiseerd getest; Edge is ook Chromium | Handmatig |
| Screenreader (NVDA of VoiceOver) | Handmatige test | Handmatig |
| Duurtest 8 uur | Te lang voor deze testronde | Op het digibord, ‘s nachts |
| Tijdcodes afstemmen op de film | Tijden zijn berekend op afstand langs de gracht | Via CMS → Route en Punten |
| Teksten bij 1b en 1c | HUA leverde geen tekst; korte teksten op basis van de beeldbank | Laten controleren door Ellen Blom |
| Engelse teksten (T07) | Vertaald door het team | HUA laat de vertaling nalezen |
