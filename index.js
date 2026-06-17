const express = require('express');
const mysql = require('mysql2/promise');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

// --- KONFIGURASI DATABASE MARIADB ---
// Sesuai panduan [2, 3]: Jangan ubah user dan password
const dbConfig = {
    host: '34.50.74.33', // IP Publik VM Asisten
    user: 'root',
    password: 'KomputasiAwan2026!',
    database: 'db_2311522034'
};

// --- ENDPOINT WAJIB: 1. /health ---
app.get('/health', async (req, res) => {
    try {
        const connection = await mysql.createConnection(dbConfig);
        await connection.end();
        res.json({
            status: "success",
            message: "Backend is running",
            database: "connected",
            student: {
                name: "Amanda Fitri Abdillah",
                nim: "2311522034"
            }
        }); // Sesuai format [4]
    } catch (error) {
        res.status(500).json({
            status: "error",
            message: "Backend is running, but database is not connected",
            database: "disconnected",
            student: {
                name: "Amanda Fitri Abdillah",
                nim: "2311522034"
            }
        }); // Sesuai format [4]
    }
});

// --- ENDPOINT WAJIB: 2. /schema ---
app.get('/schema', (req, res) => {
    res.json({
        student: { name: "Amanda Fitri Abdillah", nim: "2311522034" },
        resource: {
            name: "concerts", 
            label: "Review Konser Musik",
            description: "Aplikasi untuk mengelola data review konser musik"
        },
        fields: [
            { name: "nama_artis", label: "Nama Artis/Band", type: "text", required: true, showInTable: true },
            { name: "lokasi", label: "Lokasi Konser", type: "text", required: true, showInTable: true },
            { name: "tahun", label: "Tahun", type: "number", required: true, showInTable: true },
            { name: "rating", label: "Rating (1-5)", type: "number", required: false, showInTable: true }
        ],
        endpoints: {
            list: "/concerts", detail: "/concerts/{id}",
            create: "/concerts", update: "/concerts/{id}", delete: "/concerts/{id}"
        }
    }); // Sesuai format [5, 6]
});

// --- ENDPOINT CRUD: /concerts ---
// GET: Semua Data
app.get('/concerts', async (req, res) => {
    try {
        const connection = await mysql.createConnection(dbConfig);
        const [rows] = await connection.execute('SELECT * FROM concerts'); // Query nyata [1, 2]
        await connection.end();
        res.json({ status: "success", message: "Data retrieved successfully", data: rows });
    } catch (err) {
        res.status(500).json({ status: "error", message: err.message });
    }
});

// GET: Detail Data by ID
app.get('/concerts/:id', async (req, res) => {
    try {
        const connection = await mysql.createConnection(dbConfig);
        const [rows] = await connection.execute('SELECT * FROM concerts WHERE id = ?', [req.params.id]);
        await connection.end();
        res.json({ status: "success", message: "Data retrieved successfully", data: rows || null });
    } catch (err) {
        res.status(500).json({ status: "error", message: err.message });
    }
});

// POST: Tambah Data
app.post('/concerts', async (req, res) => {
    try {
        const { nama_artis, lokasi, tahun, rating } = req.body;
        const connection = await mysql.createConnection(dbConfig);
        const [result] = await connection.execute(
            'INSERT INTO concerts (nama_artis, lokasi, tahun, rating) VALUES (?, ?, ?, ?)',
            [nama_artis, lokasi, tahun, rating]
        );
        await connection.end();
        res.json({ status: "success", message: "Data created successfully", data: { id: result.insertId, nama_artis, lokasi, tahun, rating } }); // Format [7]
    } catch (err) {
        res.status(500).json({ status: "error", message: err.message });
    }
});

// PUT: Ubah Data
app.put('/concerts/:id', async (req, res) => {
    try {
        const { nama_artis, lokasi, tahun, rating } = req.body;
        const connection = await mysql.createConnection(dbConfig);
        await connection.execute(
            'UPDATE concerts SET nama_artis=?, lokasi=?, tahun=?, rating=? WHERE id=?',
            [nama_artis, lokasi, tahun, rating, req.params.id]
        );
        await connection.end();
        res.json({ status: "success", message: "Data updated successfully", data: { id: req.params.id, nama_artis, lokasi, tahun, rating } }); // Format [7]
    } catch (err) {
        res.status(500).json({ status: "error", message: err.message });
    }
});

// DELETE: Hapus Data
app.delete('/concerts/:id', async (req, res) => {
    try {
        const connection = await mysql.createConnection(dbConfig);
        await connection.execute('DELETE FROM concerts WHERE id = ?', [req.params.id]);
        await connection.end();
        res.json({ status: "success", message: "Data deleted successfully" }); // Format [7]
    } catch (err) {
        res.status(500).json({ status: "error", message: err.message });
    }
});

// --- ROOT ENDPOINT (untuk koneksi frontend) ---
app.get('/', (req, res) => {
    res.json({ status: "success", message: "API is running" });
});

// Menjalankan server lokal di port 8080
const PORT = process.env.PORT || 8080;
app.listen(PORT, () => {
    console.log(`Backend berjalan di http://localhost:${PORT}`);
});
