# Handleiding CMS – Ontmoet de Oudegracht

Met het CMS beheer je zelf alle inhoud van de applicatie ‘Ontmoet de Oudegracht’: de punten langs de gracht, de teksten, de archiefbeelden, de vaarroute en de instellingen. Je hebt er geen technische kennis voor nodig.

**Adres:** `https://[jullie-domein]/cms/` (lokaal: http://localhost:8088/cms/)

---

## 1. Inloggen

![Inloggen](handleiding/1-inloggen.png)

1. Vul je e-mailadres en wachtwoord in en klik op **Inloggen**.
2. Typ je vijf keer een verkeerd wachtwoord, dan wordt je account voor de veiligheid **15 minuten geblokkeerd**. Wacht dan even en probeer het opnieuw.
3. Ben je 30 minuten niet actief, dan word je automatisch uitgelogd.
4. Klaar? Klik rechtsboven op **Uitloggen**.

---

## 2. Het overzicht van de punten

![Puntenoverzicht](handleiding/2-punten.png)

Hier zie je alle punten langs de gracht, in de volgorde van de vaartocht. Het nummer is hetzelfde als op de kaart in de applicatie.

- **Bewerken** – teksten, tijden, plek of beelden aanpassen.
- **Verbergen / Publiceren** – een punt tijdelijk uit de applicatie halen of weer tonen. Er gaat niets verloren.
- **+ Nieuw punt** – een nieuw punt toevoegen.

Wijzigingen zijn direct zichtbaar in de applicatie zodra die opnieuw wordt geladen (of na de volgende reset naar het startscherm).

---

## 3. Een punt bewerken

### 3.1 Tekst

![Tekst](handleiding/3-tekst.png)

- **Titel** en **tekst** in het Nederlands zijn verplicht. Schrijf kort en in eenvoudige taal (B1), zodat kinderen en volwassenen het snappen.
- De Engelse velden mag je leeg laten.

### 3.2 Wanneer in de film?

![Tijd in de film](handleiding/4-tijd.png)

De **begintijd** is het moment waarop de boot bij dit punt aankomt: de film pauzeert dan en het verhaalkaartje verschijnt. De **eindtijd** is wanneer het punt weer ‘voorbij’ is (meestal de begintijd van het volgende punt).

Je hoeft geen seconden uit te rekenen:

1. Speel de film af en zet hem stil op het juiste moment.
2. Klik bij **Begintijd** op **Huidige videotijd gebruiken**.
3. Doe hetzelfde voor de **Eindtijd**.

De eindtijd moet altijd ná de begintijd liggen; anders krijg je een melding en wordt er niets opgeslagen.

### 3.3 Waar op de kaart?

![Plek op de kaart](handleiding/5-kaart.png)

De **rode stip** is het punt dat je bewerkt; de groene stippen zijn de andere punten.

- **Sleep** de rode stip naar de juiste plek, of **klik** ergens op de kaart.
- De breedte- en lengtegraad worden automatisch ingevuld.

### 3.4 Overig

![Overig](handleiding/6-overig.png)

- **Geluidseffect** – het geluid dat klinkt als de boot bij dit punt aankomt (bijvoorbeeld water, paardenhoeven, meeuwen, marktgeroezemoes, kar over de keien, stoomfluit, handbel of klok).
- **Volgorde** – alleen nodig als twee punten dezelfde begintijd hebben.
- **Gepubliceerd** – aangevinkt = zichtbaar in de applicatie.

Klik op **Wijzigingen opslaan**.

---

## 4. Archiefbeelden

![Archiefbronnen](handleiding/7-bronnen.png)

Bij elk punt kun je een of meer afbeeldingen uit het archief tonen.

- De **Hoofdafbeelding** (de eerste) verschijnt groot in het verhaalkaartje; de andere als kleine foto’s eronder die bezoekers kunnen aantikken.
- **Maak hoofdafbeelding** en de pijltjes **▲ ▼** veranderen de volgorde.
- **Gegevens aanpassen** klapt een formulier open waarin je de alt-tekst, het bijschrift, de bronvermelding en het jaar van een afbeelding wijzigt. Klik daarna op **Gegevens opslaan**.
- **Verwijderen** haalt de afbeelding weg (definitief).

**Een afbeelding toevoegen**

1. Kies een bestand: **JPG, PNG of WebP, maximaal 5 MB**. Is het bestand groter, dan zie je meteen een melding.
2. Vul in **wat er te zien is** (de alt-tekst). Dit is verplicht: bezoekers die slecht zien, laten dit voorlezen.
3. Vul de **bronvermelding** in, bijvoorbeeld het catalogusnummer van Het Utrechts Archief. Ook verplicht.
4. Bijschrift en jaar zijn optioneel.
5. Klik op **Bron uploaden**.

Een **punt verwijderen** kan helemaal onderaan de pagina. Vink eerst het vakje aan; het punt en alle beelden erbij worden dan definitief verwijderd.

---

## 5. De vaarroute

![Vaarroute](handleiding/8-route.png)

De vaarroute bepaalt waar het bootje op de kaart vaart. Hij bestaat uit **ijkpunten**: ‘op dit moment in de film is de boot op deze plek’. Tussen twee ijkpunten vaart de boot gelijkmatig.

**Een ijkpunt verplaatsen:** sleep een witte stip op de luchtfoto naar de juiste plek. De rij in de tabel eronder wordt geel gemarkeerd.

**Een nieuw ijkpunt toevoegen:**

1. Spoel de film naar een herkenbaar moment (bijvoorbeeld net onder een brug).
2. Klik op **Huidige videotijd gebruiken**.
3. Klik op de kaart waar de boot op dat moment is.

**Verwijderen:** vink in de tabel **Verwijderen** aan bij het ijkpunt.

Vergeet niet om op **Route opslaan** te klikken. Tip: meer ijkpunten = een boot die nauwkeuriger met de film meevaart.

---

## 6. Instellingen

![Instellingen](handleiding/9-instellingen.png)

| Instelling | Wat het doet |
|---|---|
| Introductietekst | De tekst in de welkomst-pop-up (‘Welkom aan boord!’) |
| Colofon | De tekst achter de knop **Over** (de bronvermelding staat er altijd automatisch onder) |
| Seconden zonder aanraking | **Zelf varen:** na deze tijd gaat de applicatie terug naar het startscherm. **Automatisch varen:** na deze tijd speelt een gepauzeerde film weer verder. Standaard 90. |
| Seconden per stop | Hoe lang de boot bij een stop blijft liggen bij **Automatisch varen**. 0 = altijd wachten op de bezoeker. Moet korter zijn dan de tijd zonder aanraking. |
| Videobestand en lengte | Alleen aanpassen als er een nieuwe versie van de film komt. |

---

## 7. Gebruikers (alleen beheerders)

Onder **Gebruikers** kan een beheerder collega’s toevoegen of verwijderen.

- **Redacteur** – mag alle inhoud beheren.
- **Beheerder** – mag daarnaast gebruikers beheren.

Geef een nieuwe collega een **tijdelijk wachtwoord van minstens 12 tekens**. Die collega wijzigt het daarna zelf via **Mijn account** (zie hieronder).

## 8. Je eigen wachtwoord wijzigen

Ga in het menu naar **Mijn account**, vul je huidige wachtwoord in en twee keer je nieuwe wachtwoord (minstens 12 tekens). Doe dit ook direct na de overdracht van de applicatie.

---

## 9. De applicatie in het museum

Bij het **opstarten** van het digibord (de pagina openen of herladen) verschijnt één keer de vraag: **Hoe moet de vaartocht draaien?**

- **Automatisch varen** – de film speelt eindeloos in een lus en blijft bij elke stop even liggen. Handig als het scherm vooral op afstand de aandacht moet trekken.
- **Zelf varen** – bezoekers starten zelf de vaartocht via het startscherm en tikken door de stops.

Heb je iets veranderd in het CMS? Herlaad de applicatie op het digibord (F5 of Ctrl+R) en kies opnieuw de manier van draaien.

---

## Hulp nodig?

Contact: De Werfwebbers – Levi Bhargava en Sem Stil.
