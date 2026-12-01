import { query } from '@/lib/db';

export async function buatPengingatJatuhTempo(userId) {
    // 1. Jatuh tempo besok
    await query(
        `INSERT INTO notifications (user_id, loan_id, tipe, pesan)
         SELECT l.user_id, l.id, 'jatuh_tempo',
                'Buku "' || b.judul || '" jatuh tempo besok. Segera kembalikan atau ajukan perpanjangan.'
         FROM loans l
         JOIN books b ON b.id = l.book_id
         WHERE l.user_id = $1
           AND l.status = 'Sedang Dipinjam'
           AND l.tanggal_jatuh_tempo = CURRENT_DATE + 1
         ON CONFLICT (loan_id, tipe) DO NOTHING`,
        [userId]
    );

    // 2. Jatuh tempo hari ini: memperbarui notifikasi "besok" tadi (atau membuatnya kalau belum pernah ada)
    await query(
        `INSERT INTO notifications (user_id, loan_id, tipe, pesan)
         SELECT l.user_id, l.id, 'jatuh_tempo',
                'Buku "' || b.judul || '" jatuh tempo hari ini. Segera kembalikan agar tidak terkena denda.'
         FROM loans l
         JOIN books b ON b.id = l.book_id
         WHERE l.user_id = $1
           AND l.status = 'Sedang Dipinjam'
           AND l.tanggal_jatuh_tempo = CURRENT_DATE
         ON CONFLICT (loan_id, tipe) DO UPDATE
         SET pesan = EXCLUDED.pesan,
             dibaca = FALSE,
             dibuat_pada = CURRENT_TIMESTAMP
         WHERE notifications.pesan <> EXCLUDED.pesan`,
        [userId]
    );

    // 3. Terlambat: notifikasi denda baru, dikirim sekali (DO NOTHING). Notifikasi ini nanti diperbarui
    //    saat buku dikembalikan, karena memakai tipe yang sama dengan notifikasi pengembalian.
    await query(
        `INSERT INTO notifications (user_id, loan_id, tipe, pesan)
         SELECT l.user_id, l.id, 'denda_baru',
                'Buku "' || b.judul || '" telah melewati tanggal jatuh tempo. '
                || 'Denda akan terus bertambah selama buku belum dikembalikan.'
         FROM loans l
         JOIN books b ON b.id = l.book_id
         WHERE l.user_id = $1
           AND l.status = 'Sedang Dipinjam'
           AND CURRENT_DATE > l.tanggal_jatuh_tempo
         ON CONFLICT (loan_id, tipe) DO NOTHING`,
        [userId]
    );
}