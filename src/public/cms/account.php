<?php
declare(strict_types=1);
require __DIR__ . '/../../includes/bootstrap.php';
$user = require_login();

$errors = [];
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    csrf_check();
    $current = (string) ($_POST['current'] ?? '');
    $new = (string) ($_POST['new'] ?? '');
    $repeat = (string) ($_POST['repeat'] ?? '');
    $stmt = db()->prepare('SELECT password_hash FROM users WHERE id = ?');
    $stmt->execute([$user['id']]);
    if (!password_verify($current, (string) $stmt->fetchColumn())) {
        $errors['current'] = 'Je huidige wachtwoord klopt niet.';
    }
    if (mb_strlen($new) < MIN_PASSWORD_LEN) {
        $errors['new'] = 'Het nieuwe wachtwoord moet minstens ' . MIN_PASSWORD_LEN . ' tekens lang zijn.';
    } elseif ($new !== $repeat) {
        $errors['repeat'] = 'De twee nieuwe wachtwoorden zijn niet hetzelfde.';
    } elseif ($new === $current) {
        $errors['new'] = 'Kies een ander wachtwoord dan je huidige.';
    }
    if (!$errors) {
        db()->prepare('UPDATE users SET password_hash = ? WHERE id = ?')->execute([password_hash($new, PASSWORD_DEFAULT), $user['id']]);
        session_regenerate_id(true);
        flash('success', 'Je wachtwoord is gewijzigd.');
        redirect('account.php');
    }
}

cms_header('Mijn account', $user, 'account');
?>
<h1>Mijn account</h1>
<p class="muted">Ingelogd als <?= h($user['name']) ?> (<?= h($user['email']) ?>), <?= $user['role'] === 'admin' ? 'beheerder' : 'redacteur' ?>.</p>
<section class="card">
  <h2>Wachtwoord wijzigen</h2>
  <form method="post" class="form">
    <?= csrf_field() ?>
    <label for="current">Huidig wachtwoord</label>
    <input type="password" id="current" name="current" autocomplete="current-password" required<?= err_attrs($errors, 'current') ?>>
    <?= field_error($errors, 'current') ?>
    <label for="new">Nieuw wachtwoord <span class="hint">(minstens <?= MIN_PASSWORD_LEN ?> tekens)</span></label>
    <input type="password" id="new" name="new" autocomplete="new-password" minlength="<?= MIN_PASSWORD_LEN ?>" required<?= err_attrs($errors, 'new') ?>>
    <?= field_error($errors, 'new') ?>
    <label for="repeat">Nieuw wachtwoord herhalen</label>
    <input type="password" id="repeat" name="repeat" autocomplete="new-password" required<?= err_attrs($errors, 'repeat') ?>>
    <?= field_error($errors, 'repeat') ?>
    <div class="form-actions"><button class="btn btn--primary">Wachtwoord wijzigen</button></div>
  </form>
</section>
<?php cms_footer();
