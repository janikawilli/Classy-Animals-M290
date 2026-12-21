<?php
// Liest alle Tabellen aus der Datenbank und gibt sie als JSON zurück.
header('Content-Type: application/json; charset=utf-8');
require __DIR__ . '/../config/db.php';
$tabellen = require __DIR__ . '/../config/tabellen.php';

$ausgabe = [];
foreach ($tabellen as $name => $t) {
    $spalten    = implode(', ', array_map(fn($s) => "`$s`", $t['spalten']));
    $sortierung = '`' . $t['pk'][0] . '`';

    $zeilen = $pdo->query("SELECT $spalten FROM `$name` ORDER BY $sortierung")
                  ->fetchAll(PDO::FETCH_NUM);

    $ausgabe[$name] = [
        'titel'   => $t['titel'],
        'typ'     => $t['typ'],
        'pk'      => $t['pk'],
        'spalten' => $t['spalten'],
        'zeilen'  => $zeilen,
    ];
}

echo json_encode($ausgabe, JSON_UNESCAPED_UNICODE);
