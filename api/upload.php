<?php
// Nimmt ein Bild entgegen, prüft es und speichert es im Ordner "uploads".
// Antwort: {"pfad": "uploads/....jpg"} oder {"fehler": "..."}
header('Content-Type: application/json; charset=utf-8');

const MAX_BYTES = 5 * 1024 * 1024; // 5 MB

function fehler(int $status, string $text): void {
    http_response_code($status);
    exit(json_encode(['fehler' => $text], JSON_UNESCAPED_UNICODE));
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    fehler(405, 'Nur POST ist erlaubt.');
}

$datei = $_FILES['bild'] ?? null;
if (!$datei || is_array($datei['error'])) {
    fehler(400, 'Kein Bild erhalten oder das Bild ist zu gross.');
}
if (in_array($datei['error'], [UPLOAD_ERR_INI_SIZE, UPLOAD_ERR_FORM_SIZE], true)) {
    fehler(413, 'Der Server erlaubt nur Bilder bis ' . ini_get('upload_max_filesize') . '.');
}
if ($datei['error'] !== UPLOAD_ERR_OK) {
    fehler(400, 'Das Bild wurde nicht vollständig übertragen.');
}
if ($datei['size'] > MAX_BYTES) {
    fehler(413, 'Das Bild ist grösser als 5 MB.');
}

// Den echten Dateiinhalt prüfen, nicht nur den Dateinamen
$endungen = [
    'image/jpeg' => 'jpg',
    'image/png'  => 'png',
    'image/webp' => 'webp',
    'image/gif'  => 'gif',
];
$info = @getimagesize($datei['tmp_name']);
$typ  = $info['mime'] ?? '';
if (!isset($endungen[$typ])) {
    fehler(415, 'Nur JPG, PNG, WebP und GIF sind erlaubt.');
}

$ordner = __DIR__ . '/../uploads';
if (!is_dir($ordner) && !@mkdir($ordner, 0755, true)) {
    fehler(500, 'Der Ordner "uploads" fehlt.');
}

// Zufälliger Name, damit kein vorhandenes Bild überschrieben wird
$name = bin2hex(random_bytes(16)) . '.' . $endungen[$typ];
if (!@move_uploaded_file($datei['tmp_name'], "$ordner/$name")) {
    fehler(500, 'Der Ordner "uploads" ist nicht beschreibbar.');
}
@chmod("$ordner/$name", 0644);

echo json_encode(['pfad' => "uploads/$name"], JSON_UNESCAPED_SLASHES);
