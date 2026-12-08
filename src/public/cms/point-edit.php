<?php
declare(strict_types=1);
require __DIR__ . '/../../includes/bootstrap.php';
$user = require_login();

$id = (int) ($_GET['id'] ?? 0);
$videoFile = setting('video_file');
$videoDuration = (float) setting('video_duration', '0');

function media_fields(array $in): array
{
    $e = [];
    $d = [
        'alt_nl'     => str_field($in, 'alt_nl', 255, true, 'beschrijving van de afbeelding (alt-tekst)', $e),
        'source'     => str_field($in, 'source', 255, true, 'bronvermelding', $e),
        'caption_nl' => str_field($in, 'caption_nl', 255, false, 'bijschrift', $e),
        'alt_en'     => str_field($in, 'alt_en', 255, false, 'alt-tekst (Engels)', $e),
        'caption_en' => str_field($in, 'caption_en', 255, false, 'bijschrift (Engels)', $e),
        'year'       => null,
    ];
    $yearRaw = trim((string) ($in['year'] ?? ''));
    if ($yearRaw !== '') {
        if (!ctype_digit($yearRaw) || (int) $yearRaw < 1000 || (int) $yearRaw > (int) date('Y')) {
            $e['year'] = 'Vul een geldig jaartal in, bijvoorbeeld 1929.';
        } else {
            $d['year'] = (int) $yearRaw;
        }
    }
    return [$d, $e];
}

function load_point(int $id): ?array
{
    $stmt = db()->prepare('SELECT * FROM points WHERE id = ?');
    $stmt->execute([$id]);
    return $stmt->fetch() ?: null;
}

$point = $id ? load_point($id) : null;
if ($id && !$point) {
    flash('error', 'Dit punt bestaat niet (meer).');
    redirect('points.php');
}

$errors = [];
$form = $point ?? [
    'title_nl' => '', 'title_en' => '', 'text_nl' => '', 'text_en' => '',
    'time_start' => '', 'time_end' => '', 'lat' => '', 'lng' => '',
    'sound' => '', 'sort_order' => 0, 'is_published' => 0,
];

if ($_SERVER['REQUEST_METHOD'] === 'POST' && empty($_POST) && (int) ($_SERVER['CONTENT_LENGTH'] ?? 0) > 0) {
    flash('error', 'Het bestand is te groot. Het maximum is 5 MB. Verklein de afbeelding en probeer het opnieuw.');
    redirect('point-edit.php' . ($id ? '?id=' . $id : '') . '#bronnen');
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    csrf_check();
    $action = $_POST['action'] ?? 'save';

    if ($action === 'save') {
        [$data, $errors] = validate_point($_POST, $videoDuration);
        if (!$errors) {
            $cols = ['title_nl', 'title_en', 'text_nl', 'text_en', 'time_start', 'time_end', 'lat', 'lng', 'sound', 'sort_order', 'is_published'];
            $values = array_map(fn($c) => $data[$c], $cols);
            $values[] = $user['id'];
            if ($point) {
                $set = implode(', ', array_map(fn($c) => "$c = ?", $cols));
                $values[] = $point['id'];
                db()->prepare("UPDATE points SET $set, updated_by = ? WHERE id = ?")->execute($values);
                flash('success', 'De wijzigingen zijn opgeslagen.');
                redirect('point-edit.php?id=' . $point['id']);
            }
            db()->prepare('INSERT INTO points (' . implode(', ', $cols) . ', updated_by) VALUES (' . rtrim(str_repeat('?, ', count($cols) + 1), ', ') . ')')
                ->execute($values);
            flash('success', 'Het punt is aangemaakt. Je kunt nu archiefbronnen toevoegen.');
            redirect('point-edit.php?id=' . db()->lastInsertId());
        }
        $form = array_merge($form, $_POST);
    }

    if ($point && $action === 'delete') {
        if (empty($_POST['confirm'])) {
            flash('error', 'Vink eerst aan dat je het punt echt wilt verwijderen.');
            redirect('point-edit.php?id=' . $point['id'] . '#verwijderen');
        }
        $files = db()->prepare('SELECT file_path FROM media WHERE point_id = ?');
        $files->execute([$point['id']]);
        db()->prepare('DELETE FROM points WHERE id = ?')->execute([$point['id']]);
        foreach ($files->fetchAll(PDO::FETCH_COLUMN) as $f) delete_upload($f);
        flash('success', 'Het punt ‘' . $point['title_nl'] . '’ is verwijderd.');
        redirect('points.php');
    }

    if ($point && $action === 'add_media') {
        [$md, $mErr] = media_fields($_POST);
        if (!$mErr) {
            [$file, $upErr] = store_image_upload($_FILES['image'] ?? null);
            if ($upErr) $mErr['image'] = $upErr;
        }
        if ($mErr) {
            flash('error', implode(' ', $mErr));
        } else {
            db()->prepare('INSERT INTO media (point_id, file_path, alt_nl, alt_en, caption_nl, caption_en, source, year, sort_order)
                           VALUES (?, ?, ?, ?, ?, ?, ?, ?, (SELECT COALESCE(MAX(m.sort_order), 0) + 1 FROM media m WHERE m.point_id = ?))')
                ->execute([$point['id'], $file, $md['alt_nl'], $md['alt_en'], $md['caption_nl'], $md['caption_en'], $md['source'], $md['year'], $point['id']]);
            db()->prepare('UPDATE points SET updated_by = ? WHERE id = ?')->execute([$user['id'], $point['id']]);
            flash('success', 'De archiefbron is toegevoegd.');
        }
        redirect('point-edit.php?id=' . $point['id'] . '#bronnen');
    }

    if ($point && $action === 'edit_media') {
        [$md, $mErr] = media_fields($_POST);
        $mid = (int) ($_POST['media_id'] ?? 0);
        if ($mErr) {
            flash('error', 'De gegevens zijn niet opgeslagen. ' . implode(' ', $mErr));
        } else {
            $upd = db()->prepare('UPDATE media SET alt_nl = ?, alt_en = ?, caption_nl = ?, caption_en = ?, source = ?, year = ? WHERE id = ? AND point_id = ?');
            $upd->execute([$md['alt_nl'], $md['alt_en'], $md['caption_nl'], $md['caption_en'], $md['source'], $md['year'], $mid, $point['id']]);
            db()->prepare('UPDATE points SET updated_by = ? WHERE id = ?')->execute([$user['id'], $point['id']]);
            flash('success', 'De gegevens van de archiefbron zijn opgeslagen.');
        }
        redirect('point-edit.php?id=' . $point['id'] . '#bron-' . $mid);
    }

    if ($point && $action === 'move_media') {
        $ids = db()->prepare('SELECT id FROM media WHERE point_id = ? ORDER BY sort_order, id');
        $ids->execute([$point['id']]);
        $order = $ids->fetchAll(PDO::FETCH_COLUMN);
        $pos = array_search((int) ($_POST['media_id'] ?? 0), array_map('intval', $order), true);
        $target = ($_POST['dir'] ?? '') === 'up' ? $pos - 1 : (($_POST['dir'] ?? '') === 'first' ? 0 : $pos + 1);
        if ($pos !== false && $target >= 0 && $target < count($order) && $target !== $pos) {
            $moved = array_splice($order, $pos, 1);
            array_splice($order, $target, 0, $moved);
            $upd = db()->prepare('UPDATE media SET sort_order = ? WHERE id = ? AND point_id = ?');
            foreach ($order as $i => $mid) $upd->execute([$i + 1, $mid, $point['id']]);
            flash('success', 'De volgorde van de bronnen is aangepast.');
        }
        redirect('point-edit.php?id=' . $point['id'] . '#bronnen');
    }

    if ($point && $action === 'delete_media') {
        $stmt = db()->prepare('SELECT file_path FROM media WHERE id = ? AND point_id = ?');
        $stmt->execute([(int) ($_POST['media_id'] ?? 0), $point['id']]);
        if ($file = $stmt->fetchColumn()) {
            db()->prepare('DELETE FROM media WHERE id = ? AND point_id = ?')->execute([(int) $_POST['media_id'], $point['id']]);
            delete_upload($file);
            flash('success', 'De archiefbron is verwijderd.');
        }
        redirect('point-edit.php?id=' . $point['id'] . '#bronnen');
    }
}

$media = [];
if ($point) {
    $stmt = db()->prepare('SELECT * FROM media WHERE point_id = ? ORDER BY sort_order, id');
    $stmt->execute([$point['id']]);
    $media = $stmt->fetchAll();
}
$route = db()->query('SELECT video_time AS t, lat, lng FROM route_track ORDER BY video_time')->fetchAll();
$stops = array_map(
    fn($r, $i) => ['id' => (int) $r['id'], 'n' => $i + 1, 'title' => $r['title_nl'], 'lat' => (float) $r['lat'], 'lng' => (float) $r['lng']],
    $all = db()->query('SELECT id, title_nl, lat, lng FROM points ORDER BY time_start, sort_order')->fetchAll(),
    array_keys($all)
);
$sounds = ['' => 'Geen geluid', 'water' => 'Water (plons)', 'voetstappen' => 'Voetstappen', 'paard' => 'Paardenhoeven', 'bel' => 'Handbel stadsomroeper', 'klok' => 'Klok', 'meeuwen' => 'Meeuwen', 'markt' => 'Marktgeroezemoes', 'kar' => 'Kar over de keien', 'stoomfluit' => 'Stoomfluit'];

cms_header($point ? 'Punt bewerken' : 'Nieuw punt', $user, 'points');
?>
<p><a href="points.php">← Terug naar alle punten</a></p>
<h1><?= $point ? 'Punt bewerken: ' . h($point['title_nl']) : 'Nieuw punt' ?></h1>

<?php if ($errors): ?>
  <div class="flash flash--error" role="alert">
    <p>Het punt is nog niet opgeslagen. Verbeter het volgende:</p>
    <ul><?php foreach ($errors as $e): ?><li><?= h($e) ?></li><?php endforeach; ?></ul>
  </div>
<?php endif; ?>

<form method="post" class="form form--point" novalidate>
  <?= csrf_field() ?>
  <input type="hidden" name="action" value="save">

  <fieldset class="card">
    <legend>Tekst</legend>
    <div class="cols">
      <div>
        <label for="title_nl">Titel (Nederlands) *</label>
        <input id="title_nl" name="title_nl" maxlength="150" required value="<?= h($form['title_nl']) ?>"<?= err_attrs($errors, 'title_nl') ?>>
        <?= field_error($errors, 'title_nl') ?>
        <label for="text_nl">Tekst (Nederlands) *</label>
        <p class="hint" id="hint-text">Kort en in eenvoudige taal (B1), zodat kinderen en volwassenen het snappen.</p>
        <textarea id="text_nl" name="text_nl" rows="6" maxlength="2000" required aria-describedby="hint-text"<?= err_attrs($errors, 'text_nl') ?>><?= h($form['text_nl']) ?></textarea>
        <?= field_error($errors, 'text_nl') ?>
      </div>
      <div>
        <label for="title_en">Titel (Engels)</label>
        <input id="title_en" name="title_en" maxlength="150" value="<?= h($form['title_en']) ?>" lang="en">
        <label for="text_en">Tekst (Engels)</label>
        <textarea id="text_en" name="text_en" rows="6" maxlength="2000" lang="en"><?= h($form['text_en']) ?></textarea>
      </div>
    </div>
  </fieldset>

  <fieldset class="card">
    <legend>Wanneer in de film?</legend>
    <?php if ($videoFile): ?>
      <video id="preview" class="preview" src="../<?= h($videoFile) ?>" controls muted preload="metadata" data-start="<?= h($form['time_start']) ?>"></video>
      <p class="hint">Spoel de film naar de juiste plek en druk op ‘Huidige videotijd gebruiken’.</p>
    <?php else: ?>
      <p class="hint">Er is nog geen film ingesteld (zie Instellingen). Vul de tijden in seconden in.</p>
    <?php endif; ?>
    <div class="cols">
      <div>
        <label for="time_start">Begintijd (seconden) *</label>
        <div class="inline">
          <input id="time_start" name="time_start" inputmode="decimal" required value="<?= h($form['time_start']) ?>"<?= err_attrs($errors, 'time_start') ?>>
          <?php if ($videoFile): ?><button type="button" class="btn" data-use-time="time_start">Huidige videotijd gebruiken</button><?php endif; ?>
        </div>
        <?= field_error($errors, 'time_start') ?>
      </div>
      <div>
        <label for="time_end">Eindtijd (seconden) *</label>
        <div class="inline">
          <input id="time_end" name="time_end" inputmode="decimal" required value="<?= h($form['time_end']) ?>"<?= err_attrs($errors, 'time_end') ?>>
          <?php if ($videoFile): ?><button type="button" class="btn" data-use-time="time_end">Huidige videotijd gebruiken</button><?php endif; ?>
        </div>
        <?= field_error($errors, 'time_end') ?>
      </div>
    </div>
  </fieldset>

  <fieldset class="card">
    <legend>Waar op de kaart?</legend>
    <p class="hint" id="hint-map">Klik op de kaart of sleep de rode stip om de plek te kiezen. De groene stippen zijn de andere stops, de groene lijn is de vaarroute.</p>
    <div id="pick-map" class="pick-map" data-mode="point" data-route="<?= h(json_encode($route)) ?>" data-stops="<?= h(json_encode($stops)) ?>" data-current="<?= $point ? (int) $point['id'] : 0 ?>" aria-describedby="hint-map"></div>
    <div class="cols">
      <div>
        <label for="lat">Breedtegraad *</label>
        <input id="lat" name="lat" inputmode="decimal" required value="<?= h($form['lat']) ?>"<?= err_attrs($errors, 'lat') ?>>
        <?= field_error($errors, 'lat') ?>
      </div>
      <div>
        <label for="lng">Lengtegraad *</label>
        <input id="lng" name="lng" inputmode="decimal" required value="<?= h($form['lng']) ?>"<?= err_attrs($errors, 'lng') ?>>
        <?= field_error($errors, 'lng') ?>
      </div>
    </div>
  </fieldset>

  <fieldset class="card">
    <legend>Overig</legend>
    <div class="cols">
      <div>
        <label for="sound">Geluidseffect</label>
        <select id="sound" name="sound">
          <?php foreach ($sounds as $val => $label): ?>
            <option value="<?= h($val) ?>"<?= ($form['sound'] ?? '') === $val ? ' selected' : '' ?>><?= h($label) ?></option>
          <?php endforeach; ?>
        </select>
      </div>
      <div>
        <label for="sort_order">Volgorde (bij gelijke begintijd)</label>
        <input id="sort_order" name="sort_order" type="number" value="<?= (int) $form['sort_order'] ?>">
      </div>
    </div>
    <label class="check"><input type="checkbox" name="is_published" value="1"<?= !empty($form['is_published']) ? ' checked' : '' ?>> Gepubliceerd (zichtbaar in de applicatie)</label>
  </fieldset>

  <div class="form-actions">
    <button class="btn btn--primary"><?= $point ? 'Wijzigingen opslaan' : 'Punt aanmaken' ?></button>
    <a class="btn" href="points.php">Annuleren</a>
  </div>
</form>

<?php if ($point): ?>
<section class="card" id="bronnen" aria-labelledby="bronnen-title">
  <h2 id="bronnen-title">Archiefbronnen</h2>
  <?php if ($media): ?>
    <p class="hint">De eerste afbeelding verschijnt groot in het verhaalkaartje van de app; de andere als kleine foto's eronder.</p>
    <ul class="media-list">
    <?php foreach ($media as $mi => $m): ?>
      <li>
        <img src="../uploads/<?= h($m['file_path']) ?>" alt="<?= h($m['alt_nl']) ?>">
        <div>
          <?php if ($mi === 0): ?><span class="badge badge--on">Hoofdafbeelding</span><?php endif; ?>
          <strong class="media-list__title"><?= h($m['caption_nl'] ?: $m['alt_nl']) ?></strong>
          <p class="muted"><?= h(implode(' · ', array_filter([$m['year'], $m['source']]))) ?></p>
          <div class="actions">
          <?php if (count($media) > 1): ?>
            <form method="post">
              <?= csrf_field() ?>
              <input type="hidden" name="action" value="move_media">
              <input type="hidden" name="media_id" value="<?= (int) $m['id'] ?>">
              <?php if ($mi > 0): ?><button class="btn" name="dir" value="first">Maak hoofdafbeelding<span class="visually-hidden">: <?= h($m['alt_nl']) ?></span></button>
              <button class="btn" name="dir" value="up" aria-label="Eén plek omhoog: <?= h($m['alt_nl']) ?>">▲</button><?php endif; ?>
              <?php if ($mi < count($media) - 1): ?><button class="btn" name="dir" value="down" aria-label="Eén plek omlaag: <?= h($m['alt_nl']) ?>">▼</button><?php endif; ?>
            </form>
          <?php endif; ?>
          <form method="post">
            <?= csrf_field() ?>
            <input type="hidden" name="action" value="delete_media">
            <input type="hidden" name="media_id" value="<?= (int) $m['id'] ?>">
            <button class="btn btn--danger">Verwijderen<span class="visually-hidden"> <?= h($m['alt_nl']) ?></span></button>
          </form>
          </div>
          <details class="media-edit" id="bron-<?= (int) $m['id'] ?>">
            <summary class="btn">Gegevens aanpassen<span class="visually-hidden">: <?= h($m['alt_nl']) ?></span></summary>
            <form method="post" class="form">
              <?= csrf_field() ?>
              <input type="hidden" name="action" value="edit_media">
              <input type="hidden" name="media_id" value="<?= (int) $m['id'] ?>">
              <?php $f = 'm' . (int) $m['id']; ?>
              <div class="cols">
                <div>
                  <label for="<?= $f ?>-alt">Wat is er te zien? (alt-tekst) *</label>
                  <input id="<?= $f ?>-alt" name="alt_nl" maxlength="255" required value="<?= h($m['alt_nl']) ?>">
                  <label for="<?= $f ?>-cap">Bijschrift</label>
                  <input id="<?= $f ?>-cap" name="caption_nl" maxlength="255" value="<?= h($m['caption_nl']) ?>">
                </div>
                <div>
                  <label for="<?= $f ?>-alten">Alt-tekst (Engels)</label>
                  <input id="<?= $f ?>-alten" name="alt_en" maxlength="255" lang="en" value="<?= h($m['alt_en']) ?>">
                  <label for="<?= $f ?>-capen">Bijschrift (Engels)</label>
                  <input id="<?= $f ?>-capen" name="caption_en" maxlength="255" lang="en" value="<?= h($m['caption_en']) ?>">
                </div>
              </div>
              <div class="cols">
                <div>
                  <label for="<?= $f ?>-src">Bronvermelding *</label>
                  <input id="<?= $f ?>-src" name="source" maxlength="255" required value="<?= h($m['source']) ?>">
                </div>
                <div>
                  <label for="<?= $f ?>-year">Jaar</label>
                  <input id="<?= $f ?>-year" name="year" inputmode="numeric" maxlength="4" value="<?= h($m['year']) ?>">
                </div>
              </div>
              <div class="form-actions"><button class="btn btn--primary">Gegevens opslaan</button></div>
            </form>
          </details>
        </div>
      </li>
    <?php endforeach; ?>
    </ul>
  <?php else: ?>
    <p class="muted">Nog geen bronnen bij dit punt.</p>
  <?php endif; ?>

  <h3>Bron toevoegen</h3>
  <form method="post" enctype="multipart/form-data" class="form">
    <?= csrf_field() ?>
    <input type="hidden" name="action" value="add_media">
    <input type="hidden" name="MAX_FILE_SIZE" value="<?= UPLOAD_MAX_BYTES ?>">
    <label for="image">Afbeelding * <span class="hint">(JPG, PNG of WebP, maximaal 5 MB)</span></label>
    <input type="file" id="image" name="image" accept="image/jpeg,image/png,image/webp" required data-max-bytes="<?= UPLOAD_MAX_BYTES ?>" aria-describedby="image-error">
    <p class="field-error" id="image-error" hidden></p>
    <div class="cols">
      <div>
        <label for="alt_nl">Wat is er te zien? (alt-tekst) *</label>
        <input id="alt_nl" name="alt_nl" maxlength="255" required>
        <label for="caption_nl">Bijschrift</label>
        <input id="caption_nl" name="caption_nl" maxlength="255">
      </div>
      <div>
        <label for="alt_en">Alt-tekst (Engels)</label>
        <input id="alt_en" name="alt_en" maxlength="255" lang="en">
        <label for="caption_en">Bijschrift (Engels)</label>
        <input id="caption_en" name="caption_en" maxlength="255" lang="en">
      </div>
    </div>
    <div class="cols">
      <div>
        <label for="source">Bronvermelding * <span class="hint">(bijv. catalogusnummer HUA)</span></label>
        <input id="source" name="source" maxlength="255" required>
      </div>
      <div>
        <label for="year">Jaar</label>
        <input id="year" name="year" inputmode="numeric" maxlength="4">
      </div>
    </div>
    <button class="btn btn--primary">Bron uploaden</button>
  </form>
</section>

<section class="card card--danger" id="verwijderen" aria-labelledby="del-title">
  <h2 id="del-title">Punt verwijderen</h2>
  <p>Het punt en alle bronnen erbij worden definitief verwijderd. Dit kun je niet ongedaan maken.</p>
  <form method="post">
    <?= csrf_field() ?>
    <input type="hidden" name="action" value="delete">
    <label class="check"><input type="checkbox" name="confirm" value="1" required> Ja, ik wil ‘<?= h($point['title_nl']) ?>’ verwijderen</label>
    <button class="btn btn--danger">Punt verwijderen</button>
  </form>
</section>
<?php endif;
cms_footer(['../vendor/leaflet/leaflet.js', '../js/cms.js']);
