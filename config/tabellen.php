<?php
// Alle Tabellen und Spalten, so wie sie in der Datenbank sind.
// 'pk'      = Primärschlüssel
// 'auto'    = Spalten, die die Datenbank selbst füllt (werden nicht eingegeben)
// 'spalten' = Spalten in der Reihenfolge der Anzeige
return [
    'Kunde' => [
        'titel'   => 'Kunde',
        'typ'     => 'Entität',
        'pk'      => ['Kunden_ID'],
        'auto'    => ['Kunden_ID'],
        'spalten' => ['Kunden_ID', 'Vorname', 'Nachname', 'EMail', 'Telefonnummer', 'Strasse_Nr', 'PLZ', 'Ort'],
    ],
    'Bestellungen' => [
        'titel'   => 'Bestellungen',
        'typ'     => 'Entität',
        'pk'      => ['Bestell_ID'],
        'auto'    => ['Bestell_ID'],
        'spalten' => ['Bestell_ID', 'Bestelldatum', 'Status'],
    ],
    'Produkt' => [
        'titel'   => 'Produkt',
        'typ'     => 'Entität',
        'pk'      => ['Produkt_ID'],
        'auto'    => ['Produkt_ID'],
        'spalten' => ['Produkt_ID', 'Name', 'Beschreibung', 'Bewertung', 'Preis', 'Kategorie', 'Lagerbestand', 'Bild'],
    ],
    'Accessoires' => [
        'titel'   => 'Accessoires',
        'typ'     => 'Entität',
        'pk'      => ['Accessoires_ID'],
        'auto'    => ['Accessoires_ID'],
        'spalten' => ['Accessoires_ID', 'Name', 'Beschreibung', 'Preis', 'Kategorie', 'Stilrichtung', 'Lagerbestand', 'Bild'],
    ],
    'Aufsteller' => [
        'titel'   => 'Aufsteller',
        'typ'     => 'Entität',
        'pk'      => ['Aufsteller_ID'],
        'auto'    => ['Aufsteller_ID'],
        'spalten' => ['Aufsteller_ID', 'Name', 'Preis', 'Groesse', 'Lagerbestand', 'Bild'],
    ],
    'Kunden_Bestellungen' => [
        'titel'   => 'Kunden_Bestellungen',
        'typ'     => 'Bestellposition (Kunde, Produkt, Accessoire, Aufsteller)',
        'pk'      => ['Bestell_ID', 'Produkt_ID'],
        'auto'    => [],
              'spalten' => ['Bestell_ID', 'Kunden_ID', 'Produkt_ID', 'Accessoires_ID', 'Aufsteller_ID'],
    ],
    'v_Kunden_Bestellungen' => [
        'titel'     => 'Bestellpositionen (Anzeige)',
        'typ'       => 'Ansicht',
        'pk'        => ['Bestell_ID'],
        'auto'      => [],
        'nur_lesen' => true,
        'spalten'   => ['Bestell_ID', 'Kunde', 'Produkt', 'Accessoire', 'Aufsteller'],
    ],
];
