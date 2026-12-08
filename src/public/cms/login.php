<?php
declare(strict_types=1);
require __DIR__ . '/../../includes/bootstrap.php';

if (current_user()) {
    redirect('points.php');
}

$error = null;
$email = '';
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    csrf_check();
    $email = (string) ($_POST['email'] ?? '');
    $error = attempt_login($email, (string) ($_POST['password'] ?? ''));
    if ($error === null) {
        redirect('points.php');
    }
}

cms_header('Inloggen');
?>
<div class="login-scene">
  <section class="login-hero" aria-hidden="true">
    <div class="login-hero__img"></div>
    <div class="login-hero__text">
      <p class="login-hero__kicker">Het Utrechts Archief</p>
      <p class="login-hero__title">Ontmoet de Oudegracht <span>1929</span></p>
      <p class="login-hero__sub">Beheer de stops, verhalen, archiefbeelden en de vaarroute.</p>
    </div>
    <svg class="login-route" viewBox="0 0 400 40" preserveAspectRatio="none">
      <path class="login-route__line" d="M0 20 H400" />
      <circle cx="40" cy="20" r="5" /><circle cx="120" cy="20" r="5" /><circle cx="200" cy="20" r="5" /><circle cx="280" cy="20" r="5" /><circle cx="360" cy="20" r="5" />
    </svg>
    <span class="login-boat"></span>
  </section>

  <div class="login<?= $error ? ' has-error' : '' ?>">
    <img src="../assets/img/logo-hua.svg" alt="Het Utrechts Archief" class="login__logo" width="64" height="64">
    <p class="login__kicker">CMS</p>
    <h1>Welkom terug</h1>
    <p class="muted">Log in om de inhoud van ‘Ontmoet de Oudegracht’ te beheren.</p>
    <?php if ($error): ?><p class="flash flash--error login__error" role="alert"><?= h($error) ?></p><?php endif; ?>
    <form method="post" class="form login__form" id="login-form">
      <?= csrf_field() ?>
      <div class="login__field">
        <label for="email">E-mailadres</label>
        <input type="email" id="email" name="email" value="<?= h($email) ?>" autocomplete="username" placeholder="naam@hetutrechtsarchief.nl" required<?= $email === '' ? ' autofocus' : '' ?>>
      </div>
      <div class="login__field">
        <label for="password">Wachtwoord</label>
        <div class="pw">
          <input type="password" id="password" name="password" autocomplete="current-password" required aria-describedby="caps"<?= $email !== '' ? ' autofocus' : '' ?>>
          <button type="button" class="pw__toggle" id="pw-toggle" aria-controls="password" aria-pressed="false">Toon</button>
        </div>
        <p class="login__caps" id="caps" hidden>Let op: Caps Lock staat aan.</p>
      </div>
      <button class="btn btn--primary login__submit" id="login-submit">
        <span class="login__submit-text">Inloggen</span>
        <span class="login__spinner" aria-hidden="true"></span>
      </button>
    </form>
    <p class="login__help">Wachtwoord vergeten? Vraag een beheerder om een nieuw tijdelijk wachtwoord.</p>
  </div>
</div>
<?php cms_footer(['../js/cms-login.js']);
