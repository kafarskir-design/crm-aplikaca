const express = require('express');
const sqlite3 = require('sqlite3').verbose(); // Import biblioteki SQLite
const app = express();
const PORT = 3000;

// 1. Tworzymy połączenie z bazą danych.
// Jeśli plik crm.db nie istnieje, zostanie automatycznie utworzony.
const db = new sqlite3.Database('./crm.db', (err) => {
    if (err) {
        console.error(err.message);
    }
    console.log('Połączono z bazą danych crm.db.');
});

// 2. Tworzymy tabelę na firmy (jeśli jeszcze nie istnieje)
db.run(`CREATE TABLE IF NOT EXISTS firmy (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nazwa TEXT NOT NULL,
    kontakt TEXT,
    osoba TEXT,
    adres TEXT,
    etap TEXT,
    notatki TEXT
)`);

// 3. Middleware do serwowania plików statycznych i parsowania JSON
app.use(express.static('public'));
app.use(express.json()); // To pozwoli serwerowi rozumieć dane JSON wysyłane z formularza

// 4. Tworzymy "API" - specjalne adresy do zarządzania danymi

// API Endpoint do pobierania wszystkich firm
app.get('/api/firmy', (req, res) => {
    const sql = "SELECT * FROM firmy ORDER BY nazwa";
    db.all(sql, [], (err, rows) => {
        if (err) {
            throw err;
        }
        res.json(rows); // Wysyłamy dane w formacie JSON
    });
});

// API Endpoint do dodawania nowej firmy
app.post('/api/firmy', (req, res) => {
    // Dane z formularza są w req.body
    const { nazwa, kontakt, osoba, adres, etap, notatki } = req.body;
    const sql = `INSERT INTO firmy (nazwa, kontakt, osoba, adres, etap, notatki) VALUES (?, ?, ?, ?, ?, ?)`;
    db.run(sql, [nazwa, kontakt, osoba, adres, etap, notatki], function(err) {
        if (err) {
            return console.log(err.message);
        }
        res.json({ id: this.lastID }); // Odpowiadamy ID nowo dodanego wpisu
    });
});

// Uruchomienie serwera
app.listen(PORT, () => {
    console.log(`Serwer uruchomiony na http://localhost:${PORT}`);
});