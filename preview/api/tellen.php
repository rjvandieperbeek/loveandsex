<?php
/* Waar haken kopers af? Alleen aantallen per dag en per stap: geen account, geen adres, geen personage, geen bedrag, en niets op het apparaat van de bezoeker.
   De eerste drie stappen meldt de pagina (tel.js), de rest telt de server zelf op het moment dat het gebeurt. Het overzicht staat op cijfers.html. */
declare(strict_types=1);

/* Stappen: prijs, gekozen, formulier, aangevraagd, bevestigd, ingelogd, kassa, grens (het maximum per maand hield de aankoop tegen), betaalknop en betaald. */

/* $wat is 'vonken' of 'avond'. Zolang er geen echt geld om gaat, tellen we apart als test. Tellen mag nooit iets anders laten mislukken. */
function tel(string $stap, string $wat): void
{
    try {
        $dag = (new DateTimeImmutable('now', new DateTimeZone('Europe/Amsterdam')))->format('Y-m-d');
        run('INSERT INTO las_tel VALUES (?, ?, ?, ?, 1) ON DUPLICATE KEY UPDATE n = n + 1', [$dag, (int) (stripe_aan() !== 'echt'), $wat, $stap]);
    } catch (Throwable $e) {
        error_log('LAS tellen: ' . $e->getMessage());
    }
}

/* Alleen als iemand onderweg is naar de kassa. De code is die van purchase(). */
function tel_koper(string $stap, array $in): void
{
    $code = purchase($in);
    if ($code !== '') {
        tel($stap, $code === '.a' ? 'avond' : 'vonken');
    }
}

function tel_pagina(array $in): never
{
    $stap = choice($in, 'stap', ['prijs', 'gekozen', 'formulier']);
    $wat = choice($in, 'wat', ['vonken', 'avond']);
    limit('tel', ip(), 120, 3600);
    tel($stap, $wat);
    answer(['ok' => true]);
}

/* Alleen voor de eigenaar, net als de inschrijvingen. */
function tel_overzicht(): never
{
    if (!preview_locked()) {
        throw new Refused(403, 'open', 'Dit overzicht gaat alleen open als de site achter het wachtwoord van de preview staat. Dat kon de server nu niet vaststellen.');
    }
    clean_up();
    answer(['ok' => true, 'vandaag' => (new DateTimeImmutable('now', new DateTimeZone('Europe/Amsterdam')))->format('Y-m-d'), 'rijen' => run('SELECT dag, test, wat, stap, n FROM las_tel ORDER BY dag')->fetchAll()]);
}
