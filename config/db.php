<?php
// Verbindung zur Datenbank.
// Hier die echten Zugangsdaten von Plesk eintragen.
$host = 'localhost';
$db   = 'sarah-cavalera_M290';
$user = 'sarahcavalera';
$pass = '861f4Ez-q';

$pdo = new PDO("mysql:host=$host;dbname=$db;charset=utf8mb4", $user, $pass, [
    PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
]);
