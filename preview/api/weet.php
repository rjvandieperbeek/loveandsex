<?php
/* Wat een personage de volgende avond nog mag weten. Alleen vaste zinnen uit avond/<id>-morgen.json, nooit iets wat iemand typt en nooit het gesprek.
   De bezoeker kiest per zin. Die keuze is de toestemming; consent is de versie van de tekst waar die bij hoorde (onthoud.js). Pas ze samen aan. */
declare(strict_types=1);

const WEET_TOESTEMMING = '2026-12-31b';

/* De zinnen die dit personage kan onthouden, of niets als het dat nog niet kan. */
function memory_lines(string $who): array
{
    static $all = [];
    $file = __DIR__ . "/../avond/$who-morgen.json";
    return $all[$who] ??= is_file($file) ? json_decode((string) file_get_contents($file), true, 32, JSON_THROW_ON_ERROR)['zinnen'] : [];
}

function memories(int $user): array
{
    $list = [];
    foreach (run('SELECT companion, zin, at, gezien FROM las_weet WHERE user_id = ? AND at >= ? ORDER BY at, groep', [$user, time() - WEET_TIJD])->fetchAll() as $row) {
        $line = memory_lines($row['companion'])[$row['zin']] ?? null;
        if ($line) { /* een zin die we later schrappen, telt niet meer mee */
            $list[] = ['wie' => $row['companion'], 'zin' => $row['zin'], 'tekst' => $line['weet'], 'op' => (int) $row['at'], 'gezien' => (bool) $row['gezien']];
        }
    }
    return $list;
}

/* Een korte lijst van groepen (het deel van een zin voor de punt). */
function memory_groups(array $in, string $key): array
{
    return array_values(array_filter(is_array($in[$key] ?? null) ? array_slice($in[$key], 0, 8) : [], fn ($g) => is_string($g) && preg_match('/^[a-z]{1,16}$/D', $g)));
}

/* mag: of er na een avond naar gevraagd mag worden, uit wist alles. vergeet: een zin, of 'alles'.
   zinnen: wat er bij komt, weg: groepen die verdwijnen. gezien: hier is ze de volgende avond op teruggekomen. */
function memory(array $in): never
{
    $u = user();
    $id = (int) $u['id'];
    limit('weet', (string) $id, 300, 3600);
    if (is_bool($in['mag'] ?? null)) {
        run('UPDATE las_users SET weet_uit = ? WHERE id = ?', [$in['mag'] ? null : time(), $id]);
        if (!$in['mag']) {
            run('DELETE FROM las_weet WHERE user_id = ?', [$id]);
        }
        answer(['ok' => true, 'ik' => profile(user())]);
    }
    if (($in['vergeet'] ?? null) === 'alles') {
        run('DELETE FROM las_weet WHERE user_id = ?', [$id]);
        answer(['ok' => true, 'ik' => profile($u)]);
    }
    $who = choice($in, 'wie', COMPANIONS);
    if (isset($in['vergeet'])) {
        run('DELETE FROM las_weet WHERE user_id = ? AND companion = ? AND zin = ?', [$id, $who, text($in, 'vergeet', 32)]);
        answer(['ok' => true, 'ik' => profile($u)]);
    }
    $lines = memory_lines($who);
    $keep = [];
    foreach (is_array($in['zinnen'] ?? null) ? array_slice($in['zinnen'], 0, 8) : [] as $line) {
        if (!is_string($line) || !isset($lines[$line])) {
            throw new Refused(400, 'input', 'Deze zin kennen we niet.', 'zinnen');
        }
        $keep[explode('.', $line)[0]] = $line;
    }
    if ($keep && $u['weet_uit'] !== null) {
        throw new Refused(403, 'uit', 'Onthouden staat uit. Zet het eerst aan in je account.');
    }
    $db = db();
    $db->beginTransaction();
    foreach (memory_groups($in, 'weg') as $group) {
        run('DELETE FROM las_weet WHERE user_id = ? AND companion = ? AND groep = ?', [$id, $who, $group]);
    }
    foreach (memory_groups($in, 'gezien') as $group) {
        run('UPDATE las_weet SET gezien = 1 WHERE user_id = ? AND companion = ? AND groep = ?', [$id, $who, $group]);
    }
    foreach ($keep as $group => $line) {
        run('REPLACE INTO las_weet (user_id, companion, groep, zin, consent, at) VALUES (?, ?, ?, ?, ?, ?)', [$id, $who, $group, $line, WEET_TOESTEMMING, time()]);
    }
    $db->commit();
    answer(['ok' => true, 'ik' => profile($u)]);
}
