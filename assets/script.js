/*
 * BLOCK 1: Helper – toast message
 * Shows a short message at the bottom of the page.
 */
const toastEl = document.getElementById('toast');
let toastTimer;
function toast(text) {
    toastEl.textContent = text;
    toastEl.classList.add('sichtbar');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('sichtbar'), 4000);
}

/*
 * BLOCK 2: Load table data
 * First tries data.php (needs a PHP server). If that fails, for example
 * because index.html was opened by double-click, it falls back to DEMO_DATA
 * from demo-data.js so the page still works.
 *
 * TODO BACKEND (still needed): data.php must read from the real database.
 */
async function ladeDaten() {
    try {
        const res = await fetch('../api/data.php');
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return await res.json();
    } catch (err) {
        toast('Daten konnten nicht geladen werden.');
        return {};
    }
}

/*
 * BLOCK 3: Build one table row (read-only)
 * Cells are plain text. The action buttons (Bearbeiten / Löschen) only
 * show in edit mode and open the external form or delete the row.
 */
function fuelleZelle(td, spalte, wert) {
    td.dataset.wert = wert ?? '';
    td.textContent = '';
    if (spalte === 'Bild' && wert) {
        const img = document.createElement('img');
        img.src = wert;
        img.alt = '';
        img.style.maxWidth = '80px';
        td.appendChild(img);
    } else {
        td.textContent = wert ?? '';
    }
}

function erstelleZeile(t, werte) {
    const tr = document.createElement('tr');
    t.spalten.forEach((spalte, i) => {
        const td = document.createElement('td');
        fuelleZelle(td, spalte, werte[i]);
        tr.appendChild(td);
    });

    const aktionen = document.createElement('td');
    aktionen.className = 'aktionen edit-only';
    aktionen.innerHTML =
        '<button type="button" class="btn btn-edit" data-aktion="bearbeiten">Bearbeiten</button> ' +
        '<button type="button" class="btn btn-delete" data-aktion="loeschen">Löschen</button>';
    tr.appendChild(aktionen);
    return tr;
}

/*
 * BLOCK 4: Build one table card
 * Title, type line, header row, data rows and the "+ Neue Zeile" button.
 */
function erstelleKarte(key, t) {
    const sec = document.createElement('section');
    sec.className = 'karte';
    sec.dataset.tabelle = key;

    const h2 = document.createElement('h2');
    h2.textContent = t.titel;
    const p = document.createElement('p');
    p.className = 'typ';
    p.textContent = t.typ + ' · Primärschlüssel: ' + t.pk.join(', ');

    const wrapper = document.createElement('div');
    wrapper.className = 'tabelle-wrapper';
    const table = document.createElement('table');
    const thead = document.createElement('thead');
    const headRow = document.createElement('tr');
    t.spalten.forEach(s => {
        const th = document.createElement('th');
        th.textContent = s;
        if (t.pk.includes(s)) th.className = 'pk';
        headRow.appendChild(th);
    });
    const thAkt = document.createElement('th');
    thAkt.className = 'edit-only';
    thAkt.textContent = 'Aktionen';
    headRow.appendChild(thAkt);
    thead.appendChild(headRow);

    const tbody = document.createElement('tbody');
    t.zeilen.forEach(z => tbody.appendChild(erstelleZeile(t, z)));

    table.append(thead, tbody);
    wrapper.appendChild(table);

    const add = document.createElement('button');
    add.type = 'button';
    add.className = 'btn btn-add edit-only';
    add.dataset.aktion = 'hinzufuegen';
    add.textContent = '+ Neue Zeile';

    sec.append(h2, p, wrapper, add);
    return sec;
}

/*
 * BLOCK 5: Edit mode on/off
 * Sets the class "bearbeiten" on <body>. CSS then shows the Bearbeiten,
 * Löschen and "+ Neue Zeile" buttons. The table itself is never editable.
 */
const schalter = document.getElementById('bearbeitungsmodus');
const statusEl = document.getElementById('modus-status');

schalter.addEventListener('change', () => {
    document.body.classList.toggle('bearbeiten', schalter.checked);
    statusEl.textContent = schalter.checked ? 'an' : 'aus';
});

/*
 * BLOCK 6: Send changes to the backend
 * Posts an action (insert / update / delete) as JSON to api.php.
 *
 * TODO BACKEND (still needed): api.php does not exist yet. It must validate
 * table and column names (whitelist!) and run INSERT / UPDATE / DELETE with
 * prepared statements.
 */
async function sendeAnBackend(payload) {
    try {
        const res = await fetch('api/api.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return await res.json();
    } catch (err) {
        toast('Speichern fehlgeschlagen (' + payload.aktion + ').');
        return null;
    }
}

/*
 * BLOCK 7: External edit form (dialog)
 * openForm() fills the dialog with one input per column of the chosen table.
 * For an existing row the current values are filled in and the primary key
 * fields are locked. For a new row all fields are empty and editable.
 * The form remembers which table and row it is working on.
 */
const dialog = document.getElementById('formular-dialog');
const formular = document.getElementById('formular');
const felderEl = document.getElementById('formular-felder');
const titelEl = document.getElementById('formular-titel');

let aktuelleTabelle = null;
let aktuelleZeile = null;   // <tr> being edited, or null for a new row

function oeffneFormular(key, tr) {
    const t = tabellen[key];
    aktuelleTabelle = key;
    aktuelleZeile = tr;
    felderEl.innerHTML = '';
    titelEl.textContent = (tr ? 'Bearbeiten: ' : 'Neue Zeile: ') + t.titel;

    t.spalten.forEach((spalte, i) => {
        const istPk = t.pk.includes(spalte);
        const label = document.createElement('label');
        if (istPk) label.className = 'pk';
        const span = document.createElement('span');
        span.textContent = spalte;
        const inp = document.createElement('input');
        inp.type = spalte === 'Bild' ? 'hidden' : 'text';   // Bildpfad nicht anzeigen
        inp.name = spalte;
       inp.value = tr ? tr.children[i].dataset.wert : '';
        inp.readOnly = !!(tr && istPk);
        label.append(span, inp);
        felderEl.appendChild(label);
        if (spalte === 'Bild') felderEl.appendChild(erstelleBildUpload(inp));
    });

    dialog.showModal();
}

/*
 * BLOCK 7b: Image upload (drag & drop or click)
 * Sends the file to api/upload.php and writes the returned path into the
 * "Bild" field. The row itself is only changed when "Speichern" is clicked.
 */
const speichernBtn = formular.querySelector('.btn-save');

function erstelleBildUpload(bildFeld) {
    const zone = document.createElement('button');
    zone.type = 'button';
    zone.className = 'bild-upload';

    const vorschau = document.createElement('img');
    vorschau.alt = '';
    const text = document.createElement('span');
    text.setAttribute('aria-live', 'polite');
    text.textContent = 'Bild hierher ziehen oder klicken';
    zone.append(vorschau, text);

    const auswahl = document.createElement('input');
    auswahl.type = 'file';
    auswahl.accept = 'image/jpeg,image/png,image/webp,image/gif';

    function zeigeVorschau() {
        vorschau.hidden = !bildFeld.value;
        if (bildFeld.value) vorschau.src = bildFeld.value;
    }
    zeigeVorschau();

    async function hochladen(datei) {
        if (!datei || zone.disabled) return;
        if (datei.size > 5 * 1024 * 1024) {
            text.textContent = 'Das Bild ist grösser als 5 MB.';
            return;
        }
        zone.disabled = speichernBtn.disabled = true;
        text.textContent = 'Wird hochgeladen …';
        try {
            const daten = new FormData();
            daten.append('bild', datei);
            const res = await fetch('api/upload.php', { method: 'POST', body: daten });
            const antwort = await res.json().catch(() => ({}));
            if (!res.ok || !antwort.pfad) {
                throw new Error(antwort.fehler || 'Upload fehlgeschlagen (HTTP ' + res.status + ').');
            }
            bildFeld.value = antwort.pfad;
            zeigeVorschau();
            text.textContent = 'Hochgeladen. Jetzt auf Speichern klicken.';
        } catch (err) {
            text.textContent = err.message;
        } finally {
            zone.disabled = speichernBtn.disabled = false;
        }
    }

    zone.addEventListener('click', () => { auswahl.value = ''; auswahl.click(); });
    auswahl.addEventListener('change', () => hochladen(auswahl.files[0]));
    zone.addEventListener('dragover', () => zone.classList.add('aktiv'));
    zone.addEventListener('dragleave', () => zone.classList.remove('aktiv'));
    zone.addEventListener('drop', (e) => {
        zone.classList.remove('aktiv');
        hochladen(e.dataTransfer.files[0]);
    });
    return zone;
}

// Verhindert, dass der Browser ein daneben abgelegtes Bild öffnet
dialog.addEventListener('dragover', (e) => e.preventDefault());
dialog.addEventListener('drop', (e) => e.preventDefault());

/*
 * BLOCK 8: Submit the form
 * Reads the form values, sends them to the backend (insert or update) and
 * then updates the table on the page. A new row is appended at the end.
 */
formular.addEventListener('submit', async (e) => {
    e.preventDefault();
    const t = tabellen[aktuelleTabelle];
    const daten = {}, pk = {};
    felderEl.querySelectorAll('input[name]').forEach(inp => {
        daten[inp.name] = inp.value;
        if (t.pk.includes(inp.name)) pk[inp.name] = inp.value;
    });

    const istNeu = aktuelleZeile === null;
    const ergebnis = await sendeAnBackend({
        tabelle: aktuelleTabelle, aktion: istNeu ? 'insert' : 'update', pk, daten
    });
    if (!ergebnis) return;   // Fehler: Formular offen lassen
    toast('Gespeichert.');

    const werte = t.spalten.map(s => daten[s]);
    if (istNeu) {
        const tbody = document.querySelector('[data-tabelle="' + aktuelleTabelle + '"] tbody');
        tbody.appendChild(erstelleZeile(t, werte));
    } else {
       werte.forEach((w, i) => { fuelleZelle(aktuelleZeile.children[i], t.spalten[i], w); });
       } 
    dialog.close();
});

document.getElementById('formular-abbrechen').addEventListener('click', () => dialog.close());

/*
 * BLOCK 9: Click actions (edit, add, delete)
 * One listener for all table buttons (event delegation). "Bearbeiten" and
 * "+ Neue Zeile" open the external form; "Löschen" asks for confirmation.
 */
let tabellen = {};

document.addEventListener('click', async (e) => {
    const btn = e.target.closest('[data-aktion]');
    if (!btn) return;

    const karte = btn.closest('.karte');
    const key = karte.dataset.tabelle;
    const aktion = btn.dataset.aktion;

    if (aktion === 'hinzufuegen') return oeffneFormular(key, null);

    const tr = btn.closest('tr');
    if (aktion === 'bearbeiten') return oeffneFormular(key, tr);

    if (aktion === 'loeschen') {
        if (!confirm('Diese Zeile wirklich löschen?')) return;
        const t = tabellen[key];
        const pk = {};
        t.spalten.forEach((s, i) => {
            if (t.pk.includes(s)) pk[s] = tr.children[i].textContent;
        });
        await sendeAnBackend({ tabelle: key, aktion: 'delete', pk });
        tr.remove();
    }
});

/*
 * BLOCK 10: Start
 * Loads the data and renders all table cards into <main id="tabellen">.
 */
(async function start() {
    tabellen = await ladeDaten();
    const container = document.getElementById('tabellen');
    Object.entries(tabellen).forEach(([key, t]) => container.appendChild(erstelleKarte(key, t)));
})();
