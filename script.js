// Filter katalog tanaman
const filterButtons = document.querySelectorAll('.filter-btn[data-filter]');
const plantCards = document.querySelectorAll('.tanaman-item');

filterButtons.forEach((button) => {
  button.addEventListener('click', () => {
    filterButtons.forEach((item) => item.classList.remove('active'));
    button.classList.add('active');
    plantCards.forEach((card) => {
      card.hidden = button.dataset.filter !== 'semua' && card.dataset.level !== button.dataset.filter;
    });
  });
});

// Kalkulator jadwal penyiraman
const calculatorButton = document.getElementById('hitungJadwalSiram');
if (calculatorButton) {
  calculatorButton.addEventListener('click', () => {
    const tanaman = document.getElementById('jenisTanaman').value;
    const lokasi = document.getElementById('lokasiTanam').value;
    const kotakHasil = document.getElementById('hasilKalkulator');
    const jadwalDasar = {
      sansevieria: { nama: 'Lidah Mertua', hari: 12, takaran: '150–200 ml' },
      pothos: { nama: 'Sirih Gading', hari: 5, takaran: '200–250 ml' },
      monstera: { nama: 'Monstera Deliciosa', hari: 6, takaran: '300–400 ml' },
      calathea: { nama: 'Calathea Orbifolia', hari: 3, takaran: '250 ml' }
    };
    const pilihan = jadwalDasar[tanaman];
    let hariSiram = pilihan.hari;
    let catatanLokasi;
    if (lokasi === 'indoor-ac') {
      hariSiram = Math.max(2, hariSiram - 1);
      catatanLokasi = 'Ruangan ber-AC membuat media lebih cepat kering di permukaan.';
    } else if (lokasi === 'teras') {
      hariSiram = Math.max(2, hariSiram - 2);
      catatanLokasi = 'Sirkulasi udara terbuka mempercepat penguapan air.';
    } else {
      catatanLokasi = 'Suhu ruang normal menjaga kelembapan tanah lebih stabil.';
    }
    kotakHasil.innerHTML = `
      <h3>Rekomendasi untuk ${pilihan.nama}</h3>
      <p><strong>Frekuensi Siram:</strong> Setiap <strong>${hariSiram} hari sekali</strong></p>
      <p><strong>Estimasi Takaran Air:</strong> ${pilihan.takaran} per pot standar</p>
      <p><strong>Catatan:</strong> ${catatanLokasi}</p>
    `;
    kotakHasil.hidden = false;
  });
}

// Validasi dan analisis diagnosis daun
const consultationForm = document.getElementById('formKonsultasi');
if (consultationForm) {
  consultationForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const nama = document.getElementById('namaPemilik').value.trim();
    const email = document.getElementById('emailPemilik').value.trim();
    const tanaman = document.getElementById('tanamanDipilih').value;
    const kondisiTanah = document.querySelector('input[name="kondisiTanah"]:checked').value;
    const gejalaDipilih = Array.from(document.querySelectorAll('input[name="gejala"]:checked'))
      .map((item) => item.value);
    if (!nama || !email) {
      alert('Harap isi Nama dan Email Anda terlebih dahulu.');
      return;
    }
    if (gejalaDipilih.length === 0) {
      alert('Pilih minimal satu gejala yang terlihat pada daun.');
      return;
    }
    let diagnosis;
    if (kondisiTanah === 'becek') {
      diagnosis = 'Indikasi <strong>Overwatering (Kelebihan Air)</strong> atau drainase pot tersumbat. Hentikan penyiraman selama 5–7 hari dan periksa lubang bawah pot agar akar tidak membusuk.';
    } else if (kondisiTanah === 'kering') {
      diagnosis = 'Indikasi <strong>Dehidrasi / Kelembapan Udara Rendah</strong>. Siram merata hingga air keluar dari lubang drainase, lalu jauhkan sementara dari paparan matahari langsung.';
    } else {
      diagnosis = 'Media tanam sudah cukup ideal. Gejala kemungkinan dipicu <strong>perubahan cahaya mendadak atau serangan jamur/hama ringan</strong>. Pangkas daun yang rusak dengan gunting bersih.';
    }
    const result = document.getElementById('hasilDiagnosis');
    result.innerHTML = `
      <h3>Hasil Analisis untuk ${tanaman} (Pemilik: ${nama})</h3>
      <p><strong>Gejala Terdeteksi:</strong> ${gejalaDipilih.join(', ')}</p>
      <p><strong>Analisis &amp; Saran Penanganan:</strong> ${diagnosis}</p>
    `;
    result.hidden = false;
  });
}

// Forum komentar dan pesan-kesan, disimpan terpisah di browser pengunjung.
function initForum(formId, listId, statusId, storageKey, emptyMessage) {
  const form = document.getElementById(formId);
  const list = document.getElementById(listId);
  const status = document.getElementById(statusId);
  if (!form || !list || !status) return;

  let posts = [];
  try {
    const savedPosts = window.localStorage.getItem(storageKey);
    if (savedPosts) {
      const parsedPosts = JSON.parse(savedPosts);
      if (Array.isArray(parsedPosts)) {
        posts = parsedPosts.filter((post) =>
          post &&
          typeof post.name === 'string' &&
          typeof post.message === 'string' &&
          typeof post.date === 'string'
        );
      } else {
        status.textContent = 'Data kiriman tersimpan tidak valid dan tidak dapat ditampilkan.';
      }
    }
  } catch (error) {
    status.textContent = 'Kiriman tersimpan tidak dapat dibaca dari browser ini.';
  }

  function renderPosts() {
    list.replaceChildren();
    if (posts.length === 0) {
      const empty = document.createElement('p');
      empty.className = 'forum-empty';
      empty.textContent = emptyMessage;
      list.appendChild(empty);
      return;
    }

    posts.slice().reverse().forEach((post) => {
      const article = document.createElement('article');
      article.className = 'forum-post';
      const heading = document.createElement('h4');
      heading.textContent = post.name;
      const date = document.createElement('time');
      date.dateTime = post.date;
      const parsedDate = new Date(post.date);
      date.textContent = Number.isNaN(parsedDate.getTime())
        ? 'Tanggal tidak tersedia'
        : parsedDate.toLocaleString('id-ID');
      const message = document.createElement('p');
      message.textContent = post.message;
      article.append(heading, date, message);
      list.appendChild(article);
    });
  }

  renderPosts();
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const formData = new FormData(form);
    const name = String(formData.get('nama') || '').trim();
    const message = String(formData.get('pesan') || '').trim();
    if (!name || !message) {
      status.textContent = 'Nama dan pesan harus diisi.';
      return;
    }

    const updatedPosts = [...posts, {
      name,
      message,
      date: new Date().toISOString()
    }];
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(updatedPosts));
    } catch (error) {
      status.textContent = 'Kiriman tidak dapat disimpan. Periksa pengaturan penyimpanan browser Anda.';
      return;
    }

    posts = updatedPosts;
    renderPosts();
    form.reset();
    status.textContent = 'Terima kasih, kiriman Anda berhasil ditambahkan.';
  });
}

initForum('formKomentar', 'daftarKomentar', 'statusKomentar', 'ruangHijauKomentar', 'Belum ada komentar. Jadilah yang pertama berdiskusi!');
initForum('formKesan', 'daftarKesan', 'statusKesan', 'ruangHijauKesan', 'Belum ada pesan. Bagikan pesan dan kesan Anda!');