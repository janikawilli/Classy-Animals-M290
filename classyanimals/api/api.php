<?php
// Speichert Änderungen: insert, update oder delete.
header('Content-Type: application/json; charset=utf-8');
require __DIR__ . '/../config/db.php';
$tabellen = require __DIR__ . '/../config/tabellen.php';

$anfrage = json_decode(file_get_contents('php://input'), true) ?? [];
$tabelle = $anfrage['tabelle'] ?? '';
$aktion  = $anfrage['aktion'] ?? '';

// Nur bekannte Tabellen erlauben
if (!isset($tabellen[$tabelle])) {
    http_response_code(400);
    exit(json_encode(['fehler' => 'Unbekannte Tabelle']));
}
$t = $tabellen[$tabelle];

// Nur bekannte Spalten erlauben
function pruefeSpalten(array $spalten, array $erlaubt): void {
    foreach ($spalten as $s) {
        if (!in_array($s, $erlaubt, true)) {
            throw new InvalidArgumentException('Unbekannte Spalte: ' . $s);
        }
    }
}

try {
    if ($aktion === 'insert') {
        $werte = array_diff_key($anfrage['daten'] ?? [], array_flip($t['auto']));
        pruefeSpalten(array_keys($werte), $t['spalten']);

        $namen = implode(', ', array_map(fn($s) => "`$s`", array_keys($werte)));
        $platz = implode(', ', array_fill(0, count($werte), '?'));
        $pdo->prepare("INSERT INTO `$tabelle` ($namen) VALUES ($platz)")
            ->execute(array_values($werte));

    } elseif ($aktion === 'update') {
        $werte = $anfrage['daten'] ?? [];
        $pk    = $anfrage['pk'] ?? [];
        pruefeSpalten(array_merge(array_keys($werte), array_keys($pk)), $t['spalten']);

        $aendern = array_diff_key($werte, $pk);
        if ($aendern) {
            $set   = implode(', ', array_map(fn($s) => "`$s` = ?", array_keys($aendern)));
            $where = implode(' AND ', array_map(fn($s) => "`$s` = ?", array_keys($pk)));
            $pdo->prepare("UPDATE `$tabelle` SET $set WHERE $where")
                ->execute([...array_values($aendern), ...array_values($pk)]);
        }

    } elseif ($aktion === 'delete') {
        $pk = $anfrage['pk'] ?? [];
        pruefeSpalten(array_keys($pk), $t['spalten']);

        $where = implode(' AND ', array_map(fn($s) => "`$s` = ?", array_keys($pk)));
        $pdo->prepare("DELETE FROM `$tabelle` WHERE $where")
            ->execute(array_values($pk));

    } else {
        throw new InvalidArgumentException('Unbekannte Aktion');
    }

    echo json_encode(['ok' => true]);
} catch (Throwable $e) {
    http_response_code(400);
    echo json_encode(['fehler' => $e->getMessage()]);
}
