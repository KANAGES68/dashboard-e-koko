document.addEventListener('DOMContentLoaded', () => {
    const inputs = {
        nama: document.getElementById('input_nama'),
        guru: document.getElementById('input_guru'),
        kali: document.getElementById('input_kali'),
        tarikh: document.getElementById('input_tarikh'),
        hari: document.getElementById('input_hari'),
        masa_mula: document.getElementById('input_masa_mula'),
        masa_tamat: document.getElementById('input_masa_tamat'),
        tempoh: document.getElementById('input_tempoh'),
        hadir: document.getElementById('input_hadir'),
        jumlah: document.getElementById('input_jumlah'),
        tidak_hadir: document.getElementById('input_tidak_hadir'),
        tajuk: document.getElementById('input_tajuk'),
        aktiviti: document.getElementById('input_aktiviti'),
        disediakan: document.getElementById('input_disediakan')
    };

    const views = {
        nama: document.getElementById('view_nama'),
        nama_small: document.querySelectorAll('.view_nama_small'),
        guru: document.getElementById('view_guru'),
        kali: document.getElementById('view_kali'),
        tarikh: document.getElementById('view_tarikh'),
        hari: document.getElementById('view_hari'),
        masa_mula: document.getElementById('view_masa_mula'),
        masa_tamat: document.getElementById('view_masa_tamat'),
        tempoh: document.getElementById('view_tempoh'),
        hadir: document.getElementById('view_hadir'),
        jumlah: document.getElementById('view_jumlah'),
        tidak_hadir: document.getElementById('view_tidak_hadir'),
        tajuk: document.getElementById('view_tajuk'),
        aktiviti: document.getElementById('view_aktiviti'),
        disediakan: document.getElementById('view_disediakan')
    };

    // Live Sync Function
    const sync = (key) => {
        const value = inputs[key].value || `<<${key.toUpperCase()}>>`;

        if (key === 'nama') {
            views.nama.innerText = value;
            views.nama_small.forEach(el => el.innerText = value);
        } else if (views[key]) {
            views[key].innerText = value;
        }
    };

    // Add event listeners to all inputs
    Object.keys(inputs).forEach(key => {
        inputs[key].addEventListener('input', () => sync(key));
    });

    // Handle Image Uploads with Resizing
    const handleImage = (inputId, previewId) => {
        const input = document.getElementById(inputId);
        const preview = document.getElementById(previewId);

        input.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (file) {
                // Clear placeholder
                preview.innerHTML = '<span>Memproses...</span>';

                const reader = new FileReader();
                reader.onload = (event) => {
                    const img = new Image();
                    img.onload = () => {
                        // Create canvas for resizing
                        const canvas = document.createElement('canvas');
                        const MAX_WIDTH = 1200; // Increased for better PDF quality
                        let width = img.width;
                        let height = img.height;

                        if (width > MAX_WIDTH) {
                            height *= MAX_WIDTH / width;
                            width = MAX_WIDTH;
                        }

                        canvas.width = width;
                        canvas.height = height;
                        const ctx = canvas.getContext('2d');
                        ctx.drawImage(img, 0, 0, width, height);

                        // Convert to compressed JPEG Data URL
                        const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
                        preview.innerHTML = `<img src="${dataUrl}" alt="Preview">`;
                    };
                    img.onerror = () => {
                        preview.innerHTML = '<span>Ralat gambar</span>';
                    };
                    img.src = event.target.result;
                };
                reader.onerror = () => {
                    preview.innerHTML = '<span>Ralat membaca fail</span>';
                };
                reader.readAsDataURL(file);
            }
        });
    };

    handleImage('input_gambar1', 'img_preview1');
    handleImage('input_gambar2', 'img_preview2');

    // PDF Download Functionality
    const downloadBtn = document.getElementById('downloadPDF');
    downloadBtn.addEventListener('click', async () => {
        const element = document.getElementById('report-paper');
        const filename = `LAPORAN_KOKO_${inputs.nama.value || 'BAHAGIAN_A'}_${inputs.tarikh.value || '2025'}.pdf`;

        const opt = {
            margin: 0,
            filename: filename,
            image: { type: 'jpeg', quality: 1.0 },
            html2canvas: {
                scale: 2, // Scale 2 is usually enough and faster
                useCORS: true,
                logging: false,
                letterRendering: true,
                allowTaint: false, // Changed to false for better security and reliability
                backgroundColor: '#ffffff'
            },
            jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
        };

        // UI Feedback
        const originalText = downloadBtn.innerText;
        downloadBtn.innerText = 'Sedang Menjana PDF...';
        downloadBtn.disabled = true;

        try {
            // Give a tiny delay to ensure everything is rendered
            await new Promise(resolve => setTimeout(resolve, 500));
            await html2pdf().set(opt).from(element).save();
            downloadBtn.innerText = originalText;
            downloadBtn.disabled = false;
        } catch (err) {
            console.error('PDF Error:', err);
            alert('Ralat semasa menjana PDF. Sila pastikan gambar telah dimuat naik dengan betul.');
            downloadBtn.innerText = originalText;
            downloadBtn.disabled = false;
        }
    });

    // Word Download Functionality
    const wordBtn = document.getElementById('downloadWord');
    wordBtn.addEventListener('click', () => {
        const nama = inputs.nama.value || 'NAMA PERSATUAN';
        const guru = inputs.guru.value || 'NAMA GURU';
        const kali = inputs.kali.value || '';
        const tarikh = inputs.tarikh.value || '';
        const hari = inputs.hari.value || '';
        const masaMula = inputs.masa_mula.value || '';
        const masaTamat = inputs.masa_tamat.value || '';
        const tempoh = inputs.tempoh.value || '';
        const hadir = inputs.hadir.value || '0';
        const jumlah = inputs.jumlah.value || '0';
        const tidakHadir = inputs.tidak_hadir.value || '0';
        const tajuk = inputs.tajuk.value || '';
        const aktiviti = inputs.aktiviti.value || '';
        const disediakan = inputs.disediakan.value || '';

        // Capture images as Base64 from the DOM
        const img1 = document.querySelector('#img_preview1 img')?.src || '';
        const img2 = document.querySelector('#img_preview2 img')?.src || '';

        const html = `
            <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
            <head>
                <meta charset='utf-8'>
                <title>Laporan Kokurikulum</title>
                <style>
                    body { font-family: Arial, sans-serif; font-size: 11pt; }
                    .table-main { width: 100%; border-collapse: collapse; margin-top: 10px; }
                    .table-border { border: 1px solid black; }
                    .header-center { text-align: center; }
                    .bg-blue { background-color: #6da9f2; color: white; border: 1px solid black; }
                    .underline { text-decoration: underline; font-weight: bold; }
                    .italic-blue { color: blue; font-style: italic; }
                    .padding { padding: 8px; }
                    .center { text-align: center; }
                    .left { text-align: left; }
                </style>
            </head>
            <body>
                <div class="header-center">
                    <h2 style="margin:0;">SEKOLAH JENIS KEBANGSAAN TAMIL SUNGAI TOK PAWANG</h2>
                    <p style="margin:0;">சுங்கை தோப்பாவாங் தமிழ்ப்பள்ளி</p>
                    <p style="margin:5px 0 15px 0; font-weight:bold;">LAPORAN AKTIVITI KOKURIKULUM 2025</p>
                </div>

                <p class="underline" style="text-align:center;">BAHAGIAN A</p>
                <table class="table-main">
                    <tr><td><b>Nama Persatuan / Kelab / Unit Uniform / Permainan:</b></td></tr>
                    <tr><td class="italic-blue">${nama}</td></tr>
                    <tr><td><b>Nama-nama Guru Penasihat:</b></td></tr>
                    <tr><td class="italic-blue">${guru}</td></tr>
                </table>

                <p class="underline" style="text-align:center;">BAHAGIAN B</p>
                <table class="table-main table-border">
                    <tr class="bg-blue">
                        <th class="padding">PERJUMPAAN KALI KE</th>
                        <th class="padding">TARIKH</th>
                        <th class="padding">HARI</th>
                    </tr>
                    <tr>
                        <td class="padding center">${kali}</td>
                        <td class="padding center">${tarikh}</td>
                        <td class="padding center">${hari}</td>
                    </tr>
                    <tr class="bg-blue">
                        <th class="padding">MASA MULA</th>
                        <th class="padding">MASA TAMAT</th>
                        <th class="padding">TEMPOH</th>
                    </tr>
                    <tr>
                        <td class="padding center">${masaMula}</td>
                        <td class="padding center">${masaTamat}</td>
                        <td class="padding center">${tempoh} Jam</td>
                    </tr>
                </table>

                <br>
                <table class="table-main table-border">
                    <tr class="bg-blue">
                        <th class="padding">KEHADIRAN MURID</th>
                        <th class="padding">JUMLAH MURID TIDAK HADIR</th>
                    </tr>
                    <tr>
                        <td class="padding center">${hadir} / ${jumlah} Orang</td>
                        <td class="padding center">${tidakHadir} Orang</td>
                    </tr>
                </table>

                <p class="underline" style="text-align:center;">BAHAGIAN C</p>
                <table class="table-main table-border">
                    <tr class="bg-blue">
                        <th class="padding" width="30%">PERKARA</th>
                        <th class="padding">BENTUK AKTIVITI</th>
                    </tr>
                    <tr>
                        <td class="padding"><b>TAJUK</b></td>
                        <td class="padding">${tajuk}</td>
                    </tr>
                    <tr>
                        <td class="padding"><b>AKTIVITI YANG DIJALANKAN</b></td>
                        <td class="padding">${aktiviti}</td>
                    </tr>
                </table>

                <p style="margin-top:20px;"><b>GAMBAR AKTIVITI:</b></p>
                <table width="100%" cellspacing="10">
                    <tr>
                        <td align="center" style="border:1px solid #eee; padding:5px;">
                            ${img1 ? `<img src="${img1}" width="200" height="120" style="display:block; object-fit:cover;">` : '(Tiada Gambar 1)'}
                        </td>
                        <td align="center" style="border:1px solid #eee; padding:5px;">
                            ${img2 ? `<img src="${img2}" width="200" height="120" style="display:block; object-fit:cover;">` : '(Tiada Gambar 2)'}
                        </td>
                    </tr>
                </table>

                <br><br>
                <table width="100%">
                    <tr>
                        <td width="50%">
                            <b>DISEDIAKAN OLEH:</b><br><br><br>
                            <u>${disediakan}</u><br>
                            SETIAUSAHA ${nama}
                        </td>
                        <td width="50%">
                            <b>DISAHKAN OLEH:</b><br><br><br>
                            <u>PUAN KALAIYARASI A/P KRISHNAN</u><br>
                            GPK KOKURIKULUM
                        </td>
                    </tr>
                </table>
            </body>
            </html>
        `;

        const blob = new Blob(['\ufeff', html], {
            type: 'application/msword'
        });

        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `LAPORAN_KOKO_${nama.replace(/[^a-z0-9]/gi, '_')}.doc`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    });
});
